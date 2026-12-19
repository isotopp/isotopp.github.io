---
author: isotopp
date: "2006-10-26T06:37:57Z"
feature-img: assets/img/background/rijksmuseum.jpg
tags:
  - commodore
  - hardware
  - kiel
  - lang_de
title: MuT 64er 10/86
aliases:
  - /2006/10/26/mut-64er-10-86.html
---

Im März 1983 bekam ich meinen ersten eigenen Computer, einen Commodore 64. 
Meiner war das alte Modell mit braunen statt schwarzen Funktionstasten und dem VIC I, bei dem die linken Ränder von Sprites immer flackerten.
Im Sommer 1983 kam dann eine 1541 dazu. 

Irgendwann in dieser Zeit zog ich außerdem aus der Probsteier Pampa in die tosende Großstadt, nach Kiel.
Dort lernte ich irgendwo an den üblichen Diskettentauschstellen Daniel kennen. 
Das war gut, denn so kannte ich jemanden, der wie ich im Gegensatz zu den üblichen Kopierkiddies auch selber was machte.
Ob das, was wir da gemacht haben überhaupt technisch möglich war, hat uns nur am Rande interessiert.

Irgendwann im Sommer 1985 haben wir dann gelernt, dass ein Monitorlautsprecher knackst, wenn man die SID-Lautstärke verstellt, und zwar proportional zur Änderung der Lautstärke. 
Wenn man also einige tausendmal pro Sekunde die Lautstärke umstellt, kann man eine beliebige Wellenform erzeugen.

![](64er-titel.jpg)

Daniel nahm also seinen Lötkolben und einen Haufen Drähte und verband den LED-Output des Levelmeters seiner Stereoanlage mit dem Joystick-Input seines C64.
Eine recht haarsträubende Schaltung zählte dabei die angeschalteten LEDs und generierte so die Bitkombinationen 00, 01, 10 und 11.

Ich schrieb eine kleine Endlosschleife, mit der ich die Zwei-Bit-Codes vom Port abholte und mehr als 18.000-mal pro Sekunde in irgendwelche plötzlich gar nicht mehr so reichhaltig vorhandenen Bytes im Speicher shiftete.
Weil für eine Prüfung einer Abbruchbedingung keine Zyklen mehr übrig waren, musste ich die Schleife in einem NMI-Handler zerpoken, um sie zu verlassen.
Programmabbruch durch Drücken der "Restore"-Taste, die direkt mit dem NMI-Input des Prozessors verbunden war.

All das hat fast gut funktioniert, nur der Klang war grauenhaft.
Daniel wurmte das, und irgendwann hatte er alles so satt, dass er für den monströsen Betrag von DM 250 ein russisches Exil-Oszilloskop mit einem ca. 5 cm Schirm auf dem Gebrauchtmarkt erhökerte.
Schon 15 Minuten nach dem Anschluss des Gerätes war das Problem klar:
Das Levelmeter schneidet die Kurven unten ab, sodass wir immer nur das Intervall zwischen 0 Volt und +x Volt einer Kurve gesampled haben, aber niemals die negativen Teile der Welle.

Die Einführung einer Potentialkorrektur (Nullpunkt und Amplitude) hat das Problem schnell gelöst und ich schrieb eine Kalibrierungsfunktion:
Die gelesenen Zwei-Bit-Werte wurden mit einer Lookuptable in C64 Farbcodes übersetzt und dann in die Kontrollregister für die Hintergrundfarbe geschrieben.
Vor der Aufnahme konnte man also an den Kalibrierungspotentiometern drehen und den Farbenrausch auf dem Monitor beeinflussen.
Wenn alle Farben in etwa gleich häufig zu sehen waren, war die Aufnahme korrekt ausgesteuert. 
Der Klang war - zwei Bit oder nicht - großartig!

![](kris_pubertaet.jpg)

Ich bastelte meine Aufnahmefunktion in etwas Benutzbares, und darunter verstand ich zur damaligen Zeit eine Basic-Erweiterung für das C64 Basic, 
[Speech Basic](http://www.npsnet.com/danf/cbm/languages.html).
Wir machten eine Demo-Diskette und zogen damit auf der CeBit '86 von Zeitschriftenstand zu Zeitschriftenstand.
Die Markt und Technik "64er" Redaktion machte den Sale, und plötzlich stand ich nicht nur vor dem Problem, eine Anleitung für Speech Basic und einen Artikel schreiben zu müssen, sondern auch ein für eine Veröffentlichung geeignetes Foto zu finden.
Ersteres Problem war lösbar, das zweite nicht, und so ist der Artikel in der 64er 10/86 mit dem wahrscheinlich hässlichsten Foto gedruckt worden, das je von mir gemacht worden ist.

Der Speech Basic-Artikel war mein erstes selbst verdientes Geld. 
Aber damit hörte das nicht auf: 
Da Speech Basic ja nur mit der Hardware sinnvoll war, die Daniel inzwischen in eine kleine handliche Platine umgewandelt hatte, die an den Joystick-Port zu stecken war, mussten die Leser diese Platine entweder selber bauen oder kaufen.
Daniel ließ im Artikel seine Adresse abdrucken und für nur 60 DM konnte man einen Digitizer und eine Diskette mit Speech Basic kaufen.
Einige tausend Bestellungen später waren wir, zwei Oberstufenschüler, nach unseren Maßstäben plötzlich verdammt reich.
Irgendwann Ende '86 hatte ich dann also keinen C64 mehr, sondern konnte auf eine Commodore Amiga umsteigen. 

Und so kommt es, dass mich das ganze Rechnerzeugs in diesem Monat seit 20 Jahren ernährt. 
Und in 
[ein paar Jahren](http://groups.google.com/group/sub.test/msg/1b2b1a01e36f92e9)
blogge ich Euch dann im Rahmen der Reihe "Alter Sack bloggt" mal, wie es kommt, dass ich seit 20 Jahren online bin.
