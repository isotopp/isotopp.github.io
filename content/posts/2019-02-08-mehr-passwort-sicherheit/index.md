---
author: isotopp
title: "Mehr Passwort-Sicherheit"
date: "2019-02-08T10:14:19Z"
feature-img: assets/img/background/rijksmuseum.jpg
tags:
  - pluspora_import
  - security
  - lang_de
aliases:
  - /2019/02/08/mehr-passwort-sicherheit.html
---

Basierend auf [einem Twitter-Thread](https://twitter.com/isotopp/status/1093771082400714753)

In [Aus dem Journalistischen Maschinenraum](https://pca.st/rEmK) diskutieren Peter Welchering und Kollegen von ihm den "Ändere Dein Passwort Tag".
Die fehlende Frage dabei:
Warum behaupten Leute, dass Ändern des Passworts unsicherer ist oder jemanden sicherer macht?

Szenarien sind wichtig, wann immer man über Security (oder Management) diskutiert.

Ohne Passwortmanager macht man sich das Leben schwerer, weil man sich Dinge merken muss.
Damit das funktioniert nehmen Leute schwache Passwörter, und in Folge sinkt das Sicherheitheitsniveau. 
Steht so auch in der originalen Studie.

Die Hauptgefahr dieser Tage ist die transitive Ausnutzung von Passworten:
Leute, die dasselbe Passwort etwa bei eBay und web.de haben lassen sich das eBay Passwort abphishen, wie es so gerne getan wird.
Im eBay Account ist im Admin-Panel die Mailadresse hinterlegt, sagen wir bei web.de. 
Dort wird dasselbe Passwort verwendet wie bei eBay und zack, ist der Mailaccount weg. 
Der ist aber Passwort-Vergessen Recovery-Account für ein Dutzend andere Dinge (und im IMAP Archiv kann man auch sehen, wo).
Und zack, sind die Accounts auch alle weg.

Daher ist es wichtig, generierte, starke, zufällige Passwörter zu haben.
**Und für jede Site ein anderes.**
Das kann man gar nicht genug betonen. 

Dabei heißt aber, eigentlich sollte es »Verwende einen Passwort-Manager Tag« sein. 
Das hat noch weitere Vorteile:
Man weiß, ob man ein Passwort für eine Site hat, das älter ist als deren letzte Sicherheitsschwankung.

Re den Podcast:
Im Grunde ist es ganz einfach - Nachdenken hilft.
Journalismus ist die Frage nach dem Warum.
Davon haben wir zu wenig.

Im Nachgang gab es dann die [Frage](https://twitter.com/joschtl/status/1093780755048812544):

> Kann man einem Passwortmanager uneingeschränkt vertrauen? 
> Schafft man damit nicht einen Single Point of Failure?
> Was hältst Du von "sicheres, zufallserzeugtes, nirgends elektronisch gespeichertes Passwort, das je nach Verwendungsort mit einem Prä -/In-/Sufffix versehen wird"?

Natürlich man einem Passwortmanager nicht uneingeschränkt vertrauen. 
Das kannst Du nix und niemandem. 
Das ist aber auch nicht die Frage.
Die Frage ist, ob Du im Mittel hinterher sicherer bist als vorher und die Antwort ist uneingeschränkt ja, sogar bei einem trivialen Setup.
Passwortmanager speichern nicht nur Passworte, die managen sie auch.
Was heißt das?

1. Passworte zufällig generieren.
2. Passwort Änderungshistorie dokumentieren - Wann hast Du Wo Was geändert. Das erlaubt Dir Zugriff auf alte Passworte und erlaubt Dir auch 3.:
3.Zusammen mit der Historie kannst Du nun wissen, ob Dein Passwort für http://x.de  neuer ist als der letzte Security-Fail bei http://x.de
4. Und damit kommen wir zum Reporting: Ein Passwort-Manager erlaubt Dir Deine gesamte Security Posture in der Gesamtschau zu beurteilen. Wie viele schlechte Passworte hast Du? Wie viele Passworte hast Du, die Du ändern musst, wegen 3.?
5. Erlaubt Dir Nachfolgemanagement. Wenn Du ge-bus-t wirst, können Deine Rechtsnachfolger sehen, wo Du Account hast und die Kontrolle über Deine Accounts und Assets gezielt übernehmen.

Der Unterschied zwischen "Ich hab ein Schema um mir ähnliche Passworte auszudenken, die eventuell sicher sind" und einem Management-Schema wird so hoffentlich klar.

»Was hältst Du von "Passwort mit Site-Suffix"?« Nix.

Warum nicht?
Es löst das Transitivitäts-Problem, halb.
Es ist keine **Management** Strategie für virtuelle Assets.
Es dokumentiert nix.
Weder Du noch die Leute, für die Du verantwortlich bist, haben davon einen Gewinn.

Die Frage, die Du auch lösen musst:
Was tun Dein Sohn oder Deine Frau mit all Deinem virtuellen Besitz, wenn Du mit dem Familienmobil einen Alleebaum kuschelst oder über dem guten Steak einen Infarkt bekommst - itunes Musik und Apps, Play Store Apps, Kindle Library, Steam Lib?
Leute, das ist alles nicht so schwierig: Stellt Euch einfach vor, das seien echte, anfassbare Dinge.
Für die habt Ihr Versicherungen, Treuhänder, Hinterlegungen, Kontrollen und Qualitätsstandards, sogar in einer Familie.

Jetzt dasselbe, auch für nicht anfassbare Dinge.
Die Antwort ist zwangsläufig ein Passwortmanager und ein Gespräch mit der Familie und ein Umschlag irgendwo mit Siegel drauf, wo Frau und Kinder wissen wo der ist.
