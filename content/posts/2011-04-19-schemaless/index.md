---
author: isotopp
date: "2011-04-19T11:49:31Z"
feature-img: assets/img/background/mysql.jpg
tags:
  - database
  - mysql
  - nosql
  - lang_de
title: Schemaless?
aliases:
  - /2011/04/19/schemaless.html
---
## Die Frage:

Ich brauche einmal Hilfe. Von Euch. Ich verstehe nämlich ein Konzept nicht.
Es geht um den Begriff "Schemaless", der im Zusammenhang mit einigen
NoSQL-Datenbanken verwendet wird.

Ich kann verstehen, dass für einige Leute ein ALTER TABLE wie in MySQL ein
Problem ist, weil es Tabellen während der Schemaänderung lockt. Da ALTER
TABLE in vielen Fällen die Daten zur Durchführung der Änderung umkopieren
muss, kann dieses Lock entsprechend lange bestehen bleiben, wenn die Daten
nur hinreichend groß sind.

Ich kann nicht verstehen, wieso Leute glauben, dass "Schemaless" da eine
Hilfe wäre oder wieso Leute glauben, dass es so etwas wie "Schemaless"
überhaupt gibt.

Daten in Datenbanken existieren ja in der Regel nicht im luftleeren Raum,
sondern sie werden von Code genutzt. Dieser Code macht Annahmen über die
Attribute, die in einer Tabelle (oder was immer Euer NoSQL als
Tabellenäquivalent verwendet) existieren dürfen oder müssen.

Wie geht ihr damit um, wenn ihr "schemaless" arbeitet?

Haben Eure Tabellen ein verpflichtendes Attribut "version", und Euer Code
dann einen Getter/Setter, der die Version einer Row prüft und gegebenenfalls
überflüssige Attribute entfernt, fehlende Attribute mit Defaults ergänzt und
dann im Setter die Version auf den aktuellen Stand anpasst? Wenn ja, wie ist
das "schemaless"? Ihr enforced ja ein Schema, und implementiert das ALTER
TABLE lazy, wie es in einigen Datenbanken gemacht wird, die nicht MySQL
sind.

Wenn nein: Wie geht Euer Code stattdessen mit der Situation 'fehlendes
Attribut' bzw. 'nicht mehr gebrauchtes Attribut' um?

Generell: Wie prüft Ihr Range und Validität von Daten in so einer Datenbank?

Wäre es nicht sinnvoller, ALTER TABLE so anzupassen, dass es a) Indices im
Hintergrund erzeugt und b) Zufügen, Entfernen und Ändern von Spaltentypen
lazy implementiert wie oben geschildert?

Bitte helft mir und diskutiert in den Kommentaren.

[Die Antwort]({{< relref "2011-04-20-zusammenfassung-schemaless.md" >}}) in einem späteren Artikel.
