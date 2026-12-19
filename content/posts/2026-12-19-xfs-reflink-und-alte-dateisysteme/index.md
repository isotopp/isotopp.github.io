---
author: isotopp
title: "XFS: Reflinks und alte Dateisysteme"
date: "2026-12-19T01:02:03Z"
feature-img: assets/img/background/rijksmuseum.jpg
description: "Warum cp auf XFS keinen Platz verbraucht, warum der Restore dann explodiert, und wie man alte XFS-Dateisysteme ohne Neuformatierung auf bigtime und inobtcount bringt."
toc: true
tags:
  - lang_de
  - linux
  - filesystems
  - storage
  - minecraft
---

Ich habe heute zwei Dinge über XFS gelernt.
Das erste betrifft `cp`, das zweite alte Dateisysteme.

# Reflinks

Auf dem Dedi des Schnuppels liegen drei Kopien eines sehr großen Minecraft-Servers:

```text
[root@bigbox minecraft]# du -sh fabric fabric-v21 fabric-sfour/
85G     fabric
85G     fabric-v21
85G     fabric-sfour/
```

Das sind zusammen 255 GB. Das Dateisystem ist aber nur 300 GB groß und belegt 200 GB, inklusive allem anderen in `/home`:

```text
[root@bigbox minecraft]# df -Th .
Filesystem           Type  Size  Used Avail Use% Mounted on
/dev/mapper/vg0-home xfs   300G  200G  101G  67% /home
```

Die Kopien habe ich mit `cp -r` gemacht.
Auf Alma bzw. Rocky 9.9 legt `cp` auf XFS dabei keine echten Kopien an, sondern Reflinks (`--reflink=auto`).

Ein Reflink ist kein Hardlink.
Ein Hardlink ist ein zweiter Name für dieselbe Inode: dieselbe Datei, dieselben Daten, dieselben Metadaten.
Eine Änderung über den einen Namen sieht man auch über den anderen.
`du` würde das auch nicht mitzählen.

Ein Reflink ist eine eigene Datei mit eigener Inode, deren Extents auf dieselben Datenblöcke zeigen wie die Extents des Originals.
Schreibt jemand in eine der beiden Dateien, kopiert XFS den betroffenen Bereich vorher (Copy-on-Write).
Die andere Datei bleibt unverändert.
Die Kopie kostet zunächst nur Metadaten, und sie wird erst in dem Maße teuer, in dem die Kopien auseinanderlaufen.

`du` sieht davon nichts.
Es zählt für jede Datei alle Blöcke, auch die geteilten.
Nur `df` zeigt, was wirklich belegt ist.

Wer eine echte Kopie will, schreibt `cp -r --reflink=never`.

## Backup: kein Problem

Ich sichere `/home` mit [`restic`]({{< ref "/posts/2023-12-30-restic" >}}).
Dort stören die Reflinks nicht.

`restic` zerlegt Dateien mit Content Defined Chunking in Stücke von 512 KiB bis 8 MiB.
Die Schnittstellen hängen vom Inhalt ab, nicht von festen Offsets.
Jedes Stück wird über seinen SHA-256-Hash identifiziert und im Repository nur einmal gespeichert.
Drei identische Minecraft-Welten ergeben im Repository die Stücke einer Welt und dreimal die Liste, welche Stücke zu welcher Datei gehören.

Das passiert unabhängig davon, ob die Dateien im Dateisystem als Reflinks, als Hardlinks oder als echte Kopien vorliegen.

## Restore: Explosion

Beim Restore dreht sich das um.
`restic restore` schreibt jede Datei vollständig, und es legt keine Reflinks an.
Aus 85 GB physisch belegtem Platz pro Welt werden 255 GB für drei Welten,
zusätzlich zum Rest von `/home`.
Das passt nicht in 300 GB.

Nachträglich deduplizieren kann man mit `duperemove`:

```bash
duperemove -dr --hashfile=/var/tmp/home.hash /home
```

`-r` geht rekursiv durch den Baum, `-d` dedupliziert tatsächlich, statt nur Duplikate zu melden.
`duperemove` hasht Blöcke, sucht gleiche Bereiche und übergibt sie dem Kernel mit dem Ioctl `FIDEDUPERANGE`.
Der Kernel vergleicht die Bereiche Byte für Byte, bevor er sie zusammenlegt.
Die Hashdatei speichert die Hashes, sodass ein zweiter Lauf nur geänderte Dateien neu lesen muss.

Das hat zwei Haken:

- Das Dateisystem muss die expandierten Daten zwischendurch aufnehmen können.
  Wer kein riesiges `/home` hat, muss inkrementell restoren:
  eine Welt zurückholen, die nächste zurückholen, `duperemove` laufen lassen, dann die dritte.
- Minecraft sollte dabei nicht laufen.
  Datenverlust gibt es nicht, weil der Kernel vor dem Zusammenlegen vergleicht.
  Ein laufender Server ändert aber ständig Region-Dateien, und `duperemove` arbeitet dann gegen ein bewegliches Ziel.

## Wie viel ist geteilt?

`filefrag -v` zeigt die Extents einer Datei.
Geteilte Extents tragen das Flag `shared`:

```bash
filefrag -v /home/minecraft/fabric-v21/world/region/r.0.0.mca | grep -c shared
```

Das zählt Extents, nicht Bytes,
und es sagt nur, dass ein Extent mit irgendeiner anderen Datei geteilt ist, aber nicht mit welcher.

Für zwei Bäume kann man die physischen Blockbereiche von Dateien mit demselben relativen Pfad vergleichen.
Das folgende Skript tut das:

```python {linenos=inline}
#!/usr/bin/env python3
"""Wie viel von Baum B teilt sich Datenblöcke mit Baum A?"""
import os
import re
import subprocess
import sys

# "   0:        0..    2047:    1234567..   1236614:   2048:   shared"
EXTENT = re.compile(r"^\s*\d+:\s*\d+\.\.\s*\d+:\s*(\d+)\.\.\s*(\d+):")


def extents(path):
    out = subprocess.run(
        ["filefrag", "-v", path], capture_output=True, text=True
    ).stdout
    ranges = []
    for line in out.splitlines():
        m = EXTENT.match(line)
        if m:
            ranges.append((int(m[1]), int(m[2]) + 1))
    return sorted(ranges)


def overlap(a, b):
    i = j = total = 0
    while i < len(a) and j < len(b):
        lo = max(a[i][0], b[j][0])
        hi = min(a[i][1], b[j][1])
        if lo < hi:
            total += hi - lo
        if a[i][1] < b[j][1]:
            i += 1
        else:
            j += 1
    return total


def main(a_root, b_root):
    bsize = os.statvfs(b_root).f_bsize
    total = shared = 0
    for dirpath, _, files in os.walk(b_root):
        for name in files:
            b = os.path.join(dirpath, name)
            if os.path.islink(b):
                continue
            eb = extents(b)
            total += sum(hi - lo for lo, hi in eb)
            a = os.path.join(a_root, os.path.relpath(b, b_root))
            if os.path.isfile(a) and not os.path.islink(a):
                shared += overlap(extents(a), eb)
    gib = 1024**3
    print(f"{b_root}: {total * bsize / gib:.1f} GiB belegt, "
          f"davon {shared * bsize / gib:.1f} GiB geteilt mit {a_root} "
          f"({100 * shared / max(total, 1):.1f}%)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
```

Aufruf:

```bash
python3 shared.py /home/minecraft/fabric /home/minecraft/fabric-v21
```

`filefrag -v` gibt die physischen Offsets in Dateisystemblöcken aus.
Das Skript sammelt pro Datei die Bereiche `(Start, Ende)`, sortiert sie und summiert die Überschneidung mit der gleichnamigen Datei im anderen Baum.
Dateien, die nach einem `duperemove` mit einer Datei unter anderem Pfad geteilt sind, findet es nicht.
Für die Frage „Wie weit sind meine `cp`-Kopien schon auseinandergelaufen?“ reicht es.

# Alte XFS-Dateisysteme aufrüsten

Das zweite betrifft einen anderen Server.
Dort sind einige Dateisysteme sehr alt.
`xfs_info` zeigt das:

```text
[root@server ~]# xfs_info /backup
meta-data=/dev/mapper/hdd-backup isize=512    agcount=49, agsize=33554416 blks
         =                       sectsz=4096  attr=2, projid32bit=1
         =                       crc=1        finobt=1, sparse=1, rmapbt=0
         =                       reflink=1    bigtime=0 inobtcount=0 nrext64=0
data     =                       bsize=4096   blocks=1610612736, imaxpct=5
         =                       sunit=16     swidth=64 blks
naming   =version 2              bsize=4096   ascii-ci=0, ftype=1
log      =internal log           bsize=4096   blocks=521728, version=2
         =                       sectsz=4096  sunit=1 blks, lazy-count=1
realtime =none                   extsz=4096   blocks=0, rtextents=0
```

Die interessanten Werte:

- `bigtime=0`: Zeitstempel sind 32-Bit-Sekunden und enden im Januar 2038.
  Mit `bigtime=1` reichen sie bis ins Jahr 2486.
- `inobtcount=0`: XFS führt keine Zähler für die Größe der Inode-B-Trees.
  Ohne die Zähler muss der Kernel beim Mount die Bäume jeder Allocation Group durchlaufen, um die Reservierungen zu berechnen.
  Bei 49 AGs auf Festplatten dauert das.
- `nrext64=0`: Extent-Zähler pro Datei sind 32 Bit statt 64 Bit.
  Das braucht Kernel 5.19 und ist auf diesem Server für Backups irrelevant. Ich habe es gelassen.
- `rmapbt=0`: Kein Reverse-Mapping-B-Tree.
  Den kann man nicht einfach per `xfs_admin` nachrüsten.

`bigtime` und `inobtcount` lassen sich mit aktuellen `xfsprogs` nachrüsten, ohne das Dateisystem neu anzulegen, und insbesondere für `bigtime=1` war mir das wichtig:

```bash
umount /backup
xfs_repair -n /dev/mapper/hdd-backup
xfs_admin -O bigtime=1,inobtcount=1 /dev/mapper/hdd-backup
mount /backup
xfs_info /backup | grep -E 'bigtime|inobtcount'
```

`xfs_repair -n` prüft vorher nur, ohne etwas zu ändern.
`xfs_admin -O` setzt die Feature-Flags; den eigentlichen Umbau erledigt es über `xfs_repair`, das unten drunter gestartet wird.
Danach muss `xfs_info` `bigtime=1` und `inobtcount=1` zeigen.

Auch bei 6 TB in `/backup` dauert das weniger als eine Minute.

Die Umstellung lässt sich nicht rückgängig machen.
Kernel älter als 5.10 können das Dateisystem danach nicht mehr mounten.
Auf EL9 mit Kernel 5.14 ist das egal.
