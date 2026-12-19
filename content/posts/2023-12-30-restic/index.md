---
author: isotopp
title: "Restic"
date: "2023-12-30T05:06:07Z"
feature-img: assets/img/background/rijksmuseum.jpg
toc: true
tags:
  - lang_de
  - linux
  - devops
aliases:
  - /2023/12/30/restic.html
---

Ich hatte Grund, mich mit [Restic]() für Backup auseinander zu setzen.

# Warum `restic`?

`restic` ist eine Datensicherung in ein Repository,
das intern als ein Content-Addressable Storage aufgebaut ist.
Das heißt, dass innerhalb des Backups Datenstücke liegen, 
die genau ihre (SHA256-) Prüfsumme als Dateinamen haben.

```bash
root@server:/backup/restic/data/fc# sha256sum fcec*7a5b
fcec25d3e3165d159b4dac3867d1a1831707d582215c1fa30e0277cd57dc7a5b  fcec25d3e3165d159b4dac3867d1a1831707d582215c1fa30e0277cd57dc7a5b
```
*Die Prüfsumme einer Datei im `data`-Verzeichnis eines `restic`-Repos.
Sie entspricht genau dem Namen der Datei.* 

Dies führt zu einer Datenstruktur in `restic`, die nicht ganz unähnlich der in einem
`.git`-Repository ist, und auch zu einer starken Deduplizierung von Daten.
Dateien, die in mehr als einer Generation des Backups unverändert vorkommen,
werden automatisch erkannt und nicht mehrfach gespeichert.
Stattdessen wird nur ein Reference-Count erhöht.

`restic` verschlüsselt Daten, Metadaten und Dateinamen genau wie Datei-Inhalte,
prüft die Integrität des Backups über diese Content-Prüfsummen und
stellt die Sicherung über mehrere Such- und Zugriffsmöglichkeiten zur Verfügung.

Man kann sich `restic` wie Apple Time Machine vorstellen:
Stündliche Backups, die in wenigen Sekunden durchlaufen, 
und die immer ein komplettes Image produzieren, 
auch wenn sie nur inkrementell Platz und Zeit verbrauchen.
Anders als Time Machine (oder ZFS Snapshots) ist die Lösung jedoch
unabhängig vom verwendeten Dateisystem, und unterstützt ein breites Angebot
von Backend-Storages.

# Situation

Der neue Dedi ist ein E5-1650 v3 mit 12 Threads und 128 GB RAM bei Hetzner.
Er führt stündlich ein `restic` auf die Hetzner Storagebox durch,
und weiterhin einmal täglich ein `restic` nach Hause aus.

```cronexp
10 * * * * /root/bin/run-restic
34 1 * * * /root/bin/run-restic-to-home
```
*Crontab mit den Backup-Jobs.*

Zu sichern ist ein LVM2 mit einem recht kleinen `/var/www`, `/etc` und der Kram auf `/home`, der zum Glück noch überschaubar groß ist.

```bash
# df -t xfs -h
Filesystem              Size  Used Avail Use% Mounted on
/dev/mapper/vg0-root     20G  4.0G   17G  20% /
/dev/mapper/vg0-home    200G   40G  160G  20% /home
```
*Situation mit den Dateisystemen auf dem Dedi.*

Real erfolgen faktisch alle Änderungen am Content immer unter Usern in `/home`, 
sodass vor allen Dingen die Sicherung dieser Partition dringend ist.
Speziell der Minecraft-Spieluser hat eine Menge Churn,
weil dort im Home alle Server-Instanzen liegen, auf denen gearbeitet wird.

Die lokale Sicherung erfolgt mit einem sftp-Backend auf die Hetzner Storagebox,
das Backup nach Hause verwendet ebenfalls das sftp-Backend.

# .ssh/config

Damit alles nicht so weh tut, verwenden wir einen speziellen Backup-Key,
der nur zur Datensicherung verwendet wird, und der nur die Funktion hat,
ein passwortloses Login auf den Backup-Zielen zu erlauben.

Wir generieren den Key mit

```bash
# ssh-keygen -t rsa -b 4096 -N "" -f ~/.ssh/id_backup
```

und konfigurieren ihn gleich in zwei `Host`-Matchblocks rein:

```bash
# cat .ssh/config
ServerAliveInterval 10
ServerAliveCountMax 3

HashKnownHosts no
TCPKeepAlive yes
KeepAlive yes

Host storagebox
        Hostname uxxxxxx.your-storagebox.de
        User uxxxxxx
        Port 23
        IdentityFile /root/.ssh/id_backup

Host restic
        Hostname home.example.com
        User resticuser
        Port 22
        IdentityFile /root/.ssh/id_backup
```

Dadurch können wir die Backup-Ziele korrekt vorkonfiguriert
über den Namen des Matchblocks ansprechen, also mit `storagebox` und `restic`.

Den Key müssen wir nun auch in der `authorized_keys` der Ziele hinterlegen.
Das geht genauso wie von 
[Hetzner dokumentiert](https://docs.hetzner.com/robot/storage-box/backup-space-ssh-keys/#upload).

```bash
# cat .ssh/id_backup.pub | ssh -p23 uXXXXX@uXXXXX.your-storagebox.de install-ssh-key
uXXXXX@uXXXXX.your-storagebox.de's password:
...
```

Test mit `ssh -p23 -i ~/.ssh/id_backup uXXXXX@uXXXXX.your-storagebox.de's password`.
Man landet in der restricted Shell der Storagebox,
und kann zum Beispiel mit `help` eine Kommandoliste bekommen.

# Restic handhaben
## Restic initialisieren

Damit `restic` Dinge tun kann, muss man das Repository, in dem die Backups landen,
erst einmalig initialisieren.
Dabei wird auch ein Verschlüsselungspasswort festgelegt, das nicht verloren gehen darf.

```bash
# restic -r sftp://storagebox/restic init
enter password for new repository:
enter password again:
created restic repository 1c28ea9e7b at /restic

Please note that knowledge of your password is required to access
the repository. Losing your password means that your data is
irrecoverably lost.
```

Dies erzeugt eine Verzeichnishierarchie in `/restic` auf der Storagebox.

## Restic ausführen

Das Backup-Script kann nun ausgeführt werden.
Man kann dies zu Fuß tun, wie ich hier, oder
[resticprofile](https://github.com/creativeprojects/resticprofile)
bemühen.

Ich sichere tatsächlich nicht `/home`, sondern erzeuge einen LVM2-Snapshot,
von dem die Sicherung durchgeführt wird, bevor er released wird.

Dadurch ist `/home` unveränderlich während der Sicherung, 
und die Konsistenz des Backups ist besser.

```bash
#!/usr/bin/bash

# Some basic config
SNAPLV=snap
SNAPMOUNT=/snapshot-of-home

export RESTIC_REPOSITORY=sftp://storagebox/restic
export RESTIC_PASSWORD=secret_password

# only use up to 4 cpus.
export GOMAXPROCS=4

# Make this safe to run in a crontab
set -e
set -o pipefail
export PATH=/root/.local/bin:/root/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin
cd /root

# Show free space
ssh -p 23 -i /root/.ssh/id_backup storagebox df -m
echo

# Delete old backups
restic forget \
  --keep-daily 30 \
  --keep-monthly 12 \
  --keep-within 2d \
  --keep-tag keep \
  --prune
echo

# Actually perform a backup
# 1. Snapshot and mount it
lvcreate -s -n $SNAPLV -L10G /dev/vg0/home
mount -t xfs -o nouuid /dev/vg0/$SNAPLV $SNAPMOUNT

# 2. Actual backup
restic backup \
  --json \
  --exclude-caches \
  --iexclude-file /root/bin/restic-excludes \ 
  $SNAPMOUNT /var/www /etc /root | 
jq '. | select(.message_type == "summary" )'

# 3. Get rid of the snapshot
umount $SNAPMOUNT
lvremove -f /dev/vg0/$SNAPLV
```

Alle `restic`-Subkommandos haben die Option `--json` auszugeben, was man dann
mit 
[`gron`](https://github.com/tomnomnom/gron)
oder 
[`jq`](https://github.com/jqlang/jq)
konsumieren kann.

In diesem Script erzeugen wir mit `lvcreate -s` einen Snapshot der `/home`-Partition.
Dieser wird dann in `/snapshot-of-home` gemounted.
Weil ich xfs verwendet und das versehentliches doppeltes Mounten eines Verzeichnisses verhindert, 
muss ich dies mit der Option `nouuid` tun.

Ich kann jetzt das `restic backup`-Kommando laufen lassen.
Dies erfolgt unter anderem mit der Option `--json` und wir fischen den `summary`-Block am Ende raus,
ohne die Progress Reports weiter zu beachten.

Die Option `--exclude-caches` tut genau das:
[CACHEDIR.TAG](https://bford.info/cachedir/) Verzeichnisse ignorieren.
Außerdem werden die Patterns in einer Exclude-Datei mit `--iexclude-file` ebenfalls ignoriert.
Das Prefix `i` steht hier für `ignore-case`.

Am Ende melden wir den Snapshot wieder ab, und schmeißen ihn weg.

## Garbage Collection

Am Anfang des Scripts wird einmal
`restic forget --prune`
bemüht.
Dies sind die Regeln, nach denen alte Backups verworfen werden:

- Wir heben alle Backups 2 Tage auf.
- Wir heben alle Backups mit dem Tag `keep` unbegrenzt auf.
- Wir heben 30 Tage lang das neuste Backup jeden Tages auf.
- Wir heben 12 Monate lang das neuste Backup jeden Monats auf.

Auf diese Weise haben wir bis zu einem Jahr Historie.
Dabei ist noch einmal in Erinnerung zu rufen, dass Dinge, die sich nicht ändern,
nur einmal gespeichert werden, weil `restic` dedupliziert.

Die Deduplizierung ist sehr effektiv:

```bash
# restic stats
enter password for repository:
repository 3d26efdc opened (version 2, compression level auto)
[0:00] 100.00%  2 / 2 index files loaded
scanning...
Stats in restore-size mode:
     Snapshots processed:  51
        Total File Count:  2431309
              Total Size:  1.827 TiB

# df -Th /restic/
Filesystem             Type  Size  Used Avail Use% Mounted on
/dev/mapper/vg0-restic xfs   250G   57G  194G  23% /restic
```

*1.8 TB Daten werden von 57 GB Plattenplatz repräsentiert.* 

Das `--prune` nach dem Forget gibt Plattenplatz wieder frei. 
Dabei kann es vorkommen, dass

- Der Linkcount einer Datei erniedrigt wird, sonst nichts.
- Daten frei markiert werden, aber als ungenutzter Datei in einem 16 MB "Pack" rumstehen.
- Der freie Platz im "Pack" so groß wird, dass das Pack neu geschrieben wird.
- Das Pack komplett frei wird und gelöscht werden kann.

```bash
remove 1 snapshots:
ID        Time                 Host        Tags        Paths
------------------------------------------------------------------------
dac0526f  2023-12-27 13:10:01  bigbox                  /etc
                                                       /snapshot-of-home
                                                       /var/www
------------------------------------------------------------------------
1 snapshots

[0:00] 100.00%  1 / 1 files deleted

1 snapshots have been removed, running prune
loading indexes...
loading all snapshots...
finding data that is still in use for 51 snapshots
[0:02] 100.00%  51 / 51 snapshots

searching used packs...
collecting packs for deletion and repacking
[0:00] 100.00%  3499 / 3499 packs processed


to repack:          1517 blobs / 466.577 MiB
this removes:       1341 blobs / 444.158 MiB
to delete:           138 blobs / 65.741 MiB
total prune:        1479 blobs / 509.899 MiB
remaining:        174653 blobs / 54.827 GiB
unused size after prune: 2.728 GiB (4.98% of remaining size)

repacking packs
[0:01] 100.00%  30 / 30 packs repacked

rebuilding index
[0:00] 100.00%  3468 / 3468 packs processed

deleting obsolete index files
[0:00] 100.00%  3 / 3 files deleted

removing 34 old packs
[0:00] 100.00%  34 / 34 files deleted
```

Eine detaillierte Statistik zeigt an, wie viel Platz `--prune` reclaimed hat,
und wie viel Platz noch innerhalb der Dateien ungenutzt frei ist.
Er wird bei einem späteren `--prune` freigegeben.

## Snapshots anzeigen

Snapshots anzeigen geht mit `restic snapshots`:

```bash
# restic snapshots
enter password for repository:
repository 3d26efdc opened (version 2, compression level auto)
ID        Time                 Host        Tags        Paths
------------------------------------------------------------------------
0b981e61  2023-12-25 14:21:06  bigbox                  /etc
                                                       /snapshot-of-home
                                                       /var/www

e4e36825  2023-12-25 23:10:01  bigbox                  /etc
                                                       /snapshot-of-home
                                                       /var/www
...

99153462  2023-12-29 15:10:01  bigbox                  /etc
                                                       /snapshot-of-home
                                                       /var/www
------------------------------------------------------------------------
51 snapshots
```

Wir können auch mit `restic ls` das Verzeichnis des Snapshots listen lassen,
oder mit `restic dump` eine einzelne Datei ausgeben lassen.

## Suche

Wir können einen Snapshot nach einzelnen Dateien durchsuchen.
Zum Beispiel wollen wir sehen, ob wir das File `/home/snackbag/snackbag/extras/snacksmp/v15-fast.zip` im Backup haben.

Gesichert worden ist es als `/snapshot-of-home/...`. 
Also

```bash
# restic find '/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip'
...
Found matching entries in snapshot fbb371bd from 2023-12-29 13:10:01
/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip

Found matching entries in snapshot 498bfd63 from 2023-12-29 14:10:02
/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip

Found matching entries in snapshot 99153462 from 2023-12-29 15:10:01
/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip

Found matching entries in snapshot c5d9b64a from 2023-12-29 16:10:01
/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip
```
Zum Restore brauchen wir die Snapshot-ID (also zum Beispiel: `c5d9b64a`) der Version, die wir haben wollen. 
Die Ausgabe ist chronologisch, also brauchen wir die letzte ID.

Suche geht auch mit Wildcards:

```bash
# restic find --json '*/v15-fast.zip' | gron
...
json[50] = {};
json[50].hits = 1;
json[50].matches = [];
json[50].matches[0] = {};
json[50].matches[0].atime = "2023-12-18T12:53:17+01:00";
json[50].matches[0].ctime = "2023-12-18T14:39:47.875074144+01:00";
json[50].matches[0].device_id = 64773;
json[50].matches[0].gid = 1013;
json[50].matches[0].group = "snackbag";
json[50].matches[0].inode = 67328639;
json[50].matches[0].links = 1;
json[50].matches[0].mode = 420;
json[50].matches[0].mtime = "2023-12-18T12:53:17+01:00";
json[50].matches[0].path = "/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip";
json[50].matches[0].permissions = "-rw-r--r--";
json[50].matches[0].size = 53774271;
json[50].matches[0].type = "file";
json[50].matches[0].uid = 1013;
json[50].matches[0].user = "snackbag";
json[50].snapshot = "c5d9b64aad4248840801f599baedc95467c49a2b8634a86d75be5bbd9d130bce";
```

Oder mit `jq` statt `gron`:

```bash
# restic find --json '*/v15-fast.zip' | jq '.[].snapshot'
...
"fbb371bd16a2db6c2b619d14f9c7beb8e52b7f40d212b3eafb1b1f145f731478"
"498bfd639d6ae59c926a63812aaced6dc5b541ca1302c5334913044f3b8333e6"
"9915346249d0ed02d35e43a81a46d184b75f6c00ec00133c0446a4b4a9cc8eb5"
"c5d9b64aad4248840801f599baedc95467c49a2b8634a86d75be5bbd9d130bce"
```

## Restore

Restore dann:

```bash
# mkdir workspace
# restic restore \
> --target workspace \
> --include '*/v15-fast.zip' \
c5d9b64aad4248840801f599baedc95467c49a2b8634a86d75be5bbd9d130bce
repository 3d26efdc opened (version 2, compression level auto)
[0:00] 100.00%  2 / 2 index files loaded
restoring <Snapshot c5d9b64a of [/snapshot-of-home /var/www /etc] at 2023-12-29 16:10:01.934599035 +0100 CET by root@bigbox> to workspace
Summary: Restored 6 / 1 files/dirs (51.283 MiB / 51.283 MiB) in 0:02

# find workspace/ -type f
workspace/snapshot-of-home/snackbag/snackbag/extras/snacksmp/v15-fast.zip
```

## FUSE-Mount

Das ist sehr viel schneller als ein Mount,
aber ein FUSE-Mount kann auch hilfreich sein:

```bash
# restic mount /mnt/restic
repository 3d26efdc opened (version 2, compression level auto)
[0:00] 100.00%  2 / 2 index files loaded
Now serving the repository at /mnt/restic
Use another terminal or tool to browse the contents of this folder.
When finished, quit with Ctrl-c here or umount the mountpoint.
```

In einem 2. Fenster dann:

```bash
# cd /mnt/restic/

# ls -F
hosts/  ids/  snapshots/  tags/
# ls -F ids/
ids/:
0167ffd2/  152ea32f/  2ff8540c/  59f8f55b/  9afe61d3/  d58d50fa/  f22e171d/
023a782d/  1561f1c8/  33e09326/  5eec2b8c/  a0020775/  d7c8e648/  f80f9e4f/
02478085/  1b36de2d/  3f0bce8d/  61e02a5b/  a075cdd8/  d972654b/  fbb371bd/
04216185/  1c253586/  451b146d/  6fcc9fbf/  aa916fab/  dd761561/
0b981e61/  1c64b318/  4961c739/  89aef175/  b4d945ee/  e1b58661/
0caeffbd/  2342db66/  498bfd63/  90a9861c/  be0f439a/  e4e36825/
0d7e65d4/  2566d92a/  4e2ba289/  954210a2/  c0fcfe70/  eb8ce869/
0ee4d0c9/  2cddb602/  5415cd2d/  99153462/  c5d9b64a/  ee6ad425/

# cd ids/c5d9b64a
# ls
etc  snapshot-of-home  var
# ls etc | head -3
adjtime
aliases
aliases.db
```

# `sftp` für `restic` aufsetzen

Die Sicherung vom (als kompromittiert anzusehenden) Minecraft-Server nach Hause muss passend gesichert werden.

- Wir legen einen `resticuser` nur für die Sicherung dieses Servers an.
- Er wird in der `/etc/ssh/sshd_config` auf `sftp-internal` constrained.
- Der `.ssh/authorized_keys` dieses Users wird hinterlegt, 
  und als unveränderlich markiert, um Manipulationen zu erschweren.
- Der `sftp`-User bekommt ein `chroot(2)` ins Datenverzeichnis und kann nicht auf sein eigenes Home zugreifen.

```bash
# useradd -m -c "Restic Backup von Minecraft" resticuser
...
# mkdir ~resticuser/.ssh
# scp .../id_backup.pub ~resticuser/.ssh/authorized_keys
# chown -R resticuser:resticuser ~resticuser

# chattr +i ~/.ssh/authorized_keys

# tail -5 /etc/ssh/sshd_config
...
Match User resticuser
    ChrootDirectory /backup/minecraft_backup
    ForceCommand internal-sftp
    AllowTcpForwarding no
    X11Forwarding no
    
# mkdir /backup/minecraft_backup/restic
# chown -R resticuser:resticuser /backup/minecraft_backup
```

Eine modifizierte Version von `run-restic` von oben sollte nun Daten in diesen Speicher schieben können.

# `rest-server`

(via [Mathias Gumz](https://github.com/mgumz))

[`rest-server`](https://github.com/restic/rest-server) ist ein Unterprojekt von `restic`,
das ein Server-Backend für das REST-Protokoll von `restic` implementiert.
Es hat einen `--append-only` Modus, mit dem man Backups aus unsicheren Quellen annehmen kann,
ohne dass die Backup-Quelle das Backup zerstören oder löschen kann.
Natürlich müssen `forget` und `prune` dann lokal auf dem Server getriggert werden und nicht durch den Backup-Prozess.

Das Projekt kommt mit einer umfangreichen Installationsanleitung und mit offiziellen Docker-Images,
sodass das Aufsetzen eines Servers mit wenigen Handgriffen getan ist.

Der Aufruf sieht im Wesentlichen so aus:

```bash
$ lvcreate -L 100G -n testing hdd
$ mkfs -t xfs /dev/hdd/testing
$ mkdir /backup/testing
$ mount /dev/hdd/testing /backup/testing
$ cd /backup/testing
$ htpasswd -B -c .htpasswd kris
Password: keks
$ cp /etc/apache2/md/domains/{privkey,pubcert}.pem .
$ rest-server \
  --append-only \ 
  --tls \
  --tls-cert pubcert.pem \
  --tls-key privkey.pem \  
  --path /backup/testing/ \
  --max-size 107374182400 \
  --listen '192.168.1.10:8000'
```

*Testweises Starten von `rest-server` mit lokalen Kopien der bei "Let's Encrypt" generierten Zertifikate und ein Test-Repository.*

Der Beispielaufruf startet den `rest-server` auf Port 8000 der Testmaschine.
Er verwendet Kopien der von "mod_md" generierten "Let's Encrypt"-Zertifikate aus `/etc/apache/md/domains`,
und greift auf ein "append-only"-Repository in `/backup/testing` zu.
Die Größe des Repository ist auf 100 GB (100 * 1024^3 Bytes) limitiert. 

Wir können das Repository unter dem Namen `rest:https://home.example.com:8000` ansprechen.
Also

```bash
$ export RESTIC_REPOSITORY=rest:https://home.example.com:8000
$   export RESTIC_PASSWORD=keks
$ restic init
...
$ restic backup --exclude-caches /etc 
```

zum Sichern ein paar mal laufen lassen und dann `restic snapshots` zum Ansehen der Backups.

Löschen von Backups mit `forget` und `prune` ist durch den Client nicht mehr machbar.

Stattdessen kann man das Backup lokal als `-r /backup/testing` ansprechen und per Cron
das entsprechende `forget --prune --keep...`-Regel laufen lassen.
Dabei muss man sicherstellen, dass die Datei-Eigentümer sauber bleiben,
am Besten indem man `rest-server` und den `forget`-Cronjob unter demselben
Owner laufen lässt.
