---
author: isotopp
title: "Forgejo, Forkejo und die griechische Tragödie"
date: "2026-12-23T01:02:03Z"
feature-img: assets/img/background/rijksmuseum.jpg
description: "Ein Fork findet mit lokalen LLMs Lücken in Forgejo und liefert Fixes mit, Forgejo lehnt ab. Beide Seiten wollen sichere Software, und beide handeln nach ihren Regeln. Warum das trotzdem schiefgeht."
toc: true
tags:
  - lang_de
  - ai
  - llm
  - security
  - free software
aliases:
  - /2026/12/23/forgejo-und-forkejo.html
---

**Nachtrag:**
**Mehrere Bugs sind gefixt, in [Forgejo 17.0.5](https://codeberg.org/forgejo/forgejo/src/branch/forgejo/release-notes-published/17.0.5.md).**

Aus meinem Mastodon-Thread:

[Codeberg meldet](https://social.anoxinon.de/@Codeberg/117831508891479730),
ein Forgejo-Contributor habe

> found and used a security exploit against the Forgejo organisation

auf Codeberg.
Forgejo Actions ist vorerst abgeschaltet.
Wer eine öffentliche Forgejo-Instanz betreibt, soll das auch tun.

Wer den Thread unter dieser Meldung liest, sieht eine griechische Tragödie.
Beide Seiten wollen dasselbe: Software, die man nach dem Stand der Technik sicher betreiben kann.
Beide Seiten halten sich an Regeln, die sie für richtig halten.
Und trotzdem steht am Ende eine ungefixte Lücke, eine abgeschaltete CI und ein Haufen Leute, die sich gegenseitig beschimpfen.

# Antigone und Kreon

In Sophokles' Antigone verbietet König Kreon, den Verräter Polyneikes zu bestatten.
Seine Schwester Antigone bestattet ihn trotzdem, weil die Götter es verlangen.
Kreon vertritt das Gesetz der Stadt, Antigone das Gesetz der Götter.
Beide haben nach ihren eigenen Maßstäben recht.
Keiner gibt nach, und am Ende sind fast alle tot.

Eine Tragödie braucht keinen Bösewicht.
Sie braucht zwei Seiten, die beide legitime Regeln befolgen, und eine Lage, in der diese Regeln nicht zusammenpassen.

Genau so eine Lage haben wir hier.

# Was passiert ist

Viktor Shchelochkov hat Forgejo geforkt.
Der Fork heißt [Forkejo](https://forkejo.org/forkejo/forkejo).
Viktor hat ein Rig mit 8 GPUs, lokale LLMs und einen Harness.
Damit hat er Security-Reviews über die Codebasis laufen lassen,
die Ergebnisse sortiert, daraus Tickets erzeugt und diese Tickets implementieren lassen.

Am Ende hatte er eine Liste von Schwachstellen und für jede einen Fix.

Forgejo und Codeberg sind humans-only.
Codeberg hat seine AI-Policy per Mitgliederabstimmung beschlossen,
Forgejo nimmt keine LLM-generierten Beiträge an.
Das ist eine legitime Regel einer Gemeinschaft von Freiwilligen.

Forgejo lehnte Viktors Beiträge mit wechselnden Begründungen ab:
"Slop", zu viel, nicht jetzt, weniger wichtig, nicht nach den eigenen Disclosure-Regeln.
Viktor setzte eine Deadline, mitten in die Weihnachtszeit und den Chaos Communication Congress.
Der Ton wurde auf beiden Seiten schnell unterirdisch, und ab da eskalierte es bis zur Meldung oben.

Unschuldig ist dabei niemand.
Interessant ist aber nicht, wer zuerst unhöflich war.
Interessant ist, warum es keinen guten Ausweg gab.

# Drei schlechte Optionen

Wer in einem fremden Projekt eine Lücke findet und einen Fix dafür hat, kann drei Dinge tun.

Die erste Option: Den Fix in den eigenen Fork pushen.
Das ist nach der Lizenz völlig in Ordnung.
Forkejo ist dann sicher.
Aber jeder Fix ist ein Diff, und jeder Diff zeigt, wo die Lücke war.
Wer den Diff liest, weiß, wie man jede ungepatchte Forgejo-Installation angreift.
Damit hätte Viktor Forgejo und alle seine Nutzer bloßgestellt.

Die zweite Option: Nur die Lücken melden und den Fix für sich behalten.
Dann hat Forgejo die Arbeit und Viktor den Ruhm.
Genau das werfen Maintainer Sicherheitsforschern mit LLMs derzeit vor:
Sie kippen maschinell erzeugte Reports in Projekte und überlassen die Arbeit anderen.

Die dritte Option: Lücken und Fixes zuerst an Upstream geben.
Das hat Viktor getan.
Die Fixes sind aber LLM-generiert und damit nach Forgejos eigener Policy nicht annehmbar.

Jede Option ist für irgendwen schlecht.
Viktor hat die gewählt, die für die Nutzer am wenigsten schlecht ist.
Die Deadline und der Ton sind ihm anzulasten.
Die Wahl der Option nicht.

# Lücken sind Fakten

Eine Schwachstelle ist ein Fakt.
Sie existiert, egal wer sie gefunden hat und mit welchem Werkzeug.
Fakten stehen außerhalb des Urheberrechts und außerhalb jeder Contribution Policy,
und es ist ihnen egal, was man von ihnen hält.
Man kann Deichbau und die Waterschap doof finden, die Nordsee kümmert das nicht.

Die Ironie ist, dass die Codebasis humans-only ist.
Die Fehler darin sind also handgeklöppelt.
Abgelehnt wird das maschinelle Finden und das maschinelle Fixen.

Ob sich Angreifer an diese Policy halten, ist eine rhetorische Frage.

Viktor hat seine Lücken mit lokalen Modellen gefunden, nicht mit einem Frontier-Modell im Rechenzentrum.
Das ist der wichtigste Teil der Geschichte.
Ich habe [an anderer Stelle]({{< relref "2026-09-14-sie-wollen-eine-pause-es-wird-keine-geben" >}}) beschrieben,
dass brauchbare Modelle inzwischen auf einem Rechner unter dem Schreibtisch laufen.
Sie sind veröffentlicht, kopiert und quantisiert, und man kann sie nicht zurückrufen.

Das heißt:
Lücken zu finden ist billig geworden, für jeden.
Eine humans-only Policy filtert dann nicht die Angreifer heraus.
Sie filtert die freundlichen Finder heraus, die sich die Mühe machen, Upstream zu informieren.

Meine eigene Frage ist viel kleiner:
Bekomme ich mein Forgejo dicht?
Die Antwort ist derzeit nein.

# Slop ist prozesslos

Forgejo nennt Viktors Beiträge "Slop".
Das Wort trägt einen großen Teil der Ablehnung, deshalb lohnt es sich, genau hinzusehen.

Neue Technik beginnt immer links im [Cynefin-Modell]({{< relref "2026-11-06-ueber-den-umgang-mit-neuer-technik" >}}).
Wir haben kein Modell von ihrer Funktion, keinen dokumentierten Ablauf und keine Metriken.
Die Ergebnisse sind überraschend gut und überraschend schlecht, und niemand weiß vorher, welches von beiden kommt.
LLMs im Chatfenster ohne Arbeitsablauf liefern genau das.
Das ist Slop, und die Abneigung dagegen ist berechtigt.

Slop ist aber kein Merkmal des Werkzeugs, sondern eines fehlenden Prozesses.

Ein Modell in einem [Harness]({{< relref "2026-10-14-ein-harness-schliesst-die-schleife" >}}) arbeitet in einer Schleife.
Es liest Code, schreibt eine Änderung und ruft Compiler, Tests, Linter und Race Detector auf.
Diese Werkzeuge sind mechanisch und deterministisch.
Ein Typfehler verschwindet nicht, weil das Modell überzeugend erklärt, warum der Code trotzdem richtig ist.
Was durchfällt, korrigiert das Modell und versucht es neu.

Davor liegt die Spezifikation.
In meinem [Specialization Workflow](https://github.com/isotopp/kris-skill/tree/main/specialization-workflow)
werden aus einer Idee zuerst User Stories, die ein Mensch abnimmt,
dann Tickets, die die Stories beschränken,
und erst dann Code, den die Tickets beschränken.
Am Ende stehen ein Review des Diffs und eine Demo, mit der ich prüfe, ob das Ergebnis tut, was die Story verlangt.

Viktors Pipeline aus Review, Tickets und Implementierung ist so ein Prozess.
Ich habe dasselbe für [gonn](https://github.com/isotopp/gonn) gemacht, einen generierten USENET-News-Server,
und das [Security-Review](https://github.com/isotopp/gonn/tree/main/developer/done/2026-12-13-security-review)
mit Findings, Stories, Tickets, Code-Review und Demo im Repository abgelegt.
Jeder kann nachlesen, was gefunden, was geändert und wie es geprüft wurde.

Das ist nicht Slop.
Es ist Software, die nach einem prüfbaren Verfahren entsteht.
Ob man sie in sein Projekt aufnehmen will, ist eine andere Frage.
Man kann aber nicht mehr behaupten, sie sei qualitativ wertlos, ohne sie anzusehen.

Wer alles mit LLM-Beteiligung "Slop" nennt,
benennt nicht mehr das Problem, sondern das Lager.
Damit wird aus einer technischen Diskussion eine Glaubensfrage,
und über Glaubensfragen kann man nicht verhandeln.

# Finden ist billig, Fixen ist teuer

Nehmen wir an, Forgejo bleibt bei seiner Regel.
Dann muss jemand die Lücken von Hand schließen.
Das ist legitim.
Es ist aber langsam, und die Frage ist, ob es schnell genug ist.

Derzeit boote ich meine Dedis öfter als Windows-Maschinen,
weil Kernel-Patches für kritische Bugs so oft kommen.
Ein Ende ist nicht abzusehen.
Viele dieser Bugs finden Leute mit Werkzeugen, die es vor zwei Jahren so nicht gab.

INN wurde vor einigen Wochen eingestellt.
Die beiden verbliebenen Maintainer konnten nicht mehr mithalten.
Bei einem USENET-Server ist das zu verschmerzen.
Bei einer Instanz von Forgejo oder ähnlich, auf der andere Leute ihren Code und ihre CI betreiben, nicht.

Die Folge ist:
Wenn Finden billig wird, wird Fixen der Engpass.
Ein Projekt, das maschinell gefundene Lücken von Hand schließen will,
während die Angreifer maschinell suchen,
läuft in einem Rennen mit, in dem die andere Seite das Tempo bestimmt.

Dasselbe gilt für Software insgesamt.
Mit LLMs werden die Kosten für das Schreiben von Code marginal.
Den Preis bestimmen Wartung und Betrieb:
Ich muss meine Software inventarisieren, die Komponenten katalogisieren, Fixes finden und integrieren,
neu bauen, validieren und ohne Unterbrechung ausrollen.
Das läuft ständig, und jedes Update kann Rückwärtskompatibilität brechen.

# Open Source ist nicht mehr 1996

Ein Einwand im Thread lautet:
FOSS-Projekte sind Gemeinschaften Gleichgesinnter mit eigenen sozialen Regeln.
Diese Regeln sind die Grundlage der Zusammenarbeit, und wem sie nicht passen, der soll woanders mitmachen.

Das stimmt, und es war vor 30 Jahren die ganze Geschichte.

Heute ist viel Open Source eine Kooperation von Firmen,
teils in einer Form, die ohne das OSS-Etikett kartellrechtlich heikel wäre.
AWS hat die Aneignung von OSS zum Geschäftsmodell gemacht:
Ihr schreibt den Code für lau, wir kassieren für den Betrieb.
Elastic, Redis, HashiCorp und MariaDB können davon erzählen.

Dazu kommt die Produkthaftung für Software.
OSS ist davon ganz oder teilweise ausgenommen.
Wer aber populäre OSS schreibt, die in kritischer Infrastruktur läuft,
hat Security- und Haftungsrisiken an der Backe, ob er will oder nicht.

Forgejo und Freunde sind kritische Infrastruktur.
Auf ihr liegen Quellen, Releases, Secrets und CI-Pipelines anderer Projekte.
Eine Lücke dort ist eine Lücke in der Supply Chain von allem, was dort gebaut wird.

"Kritische Infrastruktur" und "Freiwillige" passen nicht gut zusammen.
Das ist nicht die Schuld der Freiwilligen.
Es ist aber eine Tatsache, und sie wird durch eine Abstimmung nicht weniger wahr.

Codeberg hat sich mit seiner Entscheidung in eine Ecke gemalt.
Durchsetzen lässt sie sich nicht, weil niemand prüfen kann, wie ein Patch oder ein Finding entstanden ist.
Man hat ein Zeichen gesetzt.
Jetzt kommt ein ehrlicher Beitrag, der sich an das Zeichen nicht hält, und es gibt keinen Weg, ihn anzunehmen, ohne das Gesicht zu verlieren.

Ich bin trotzdem noch Mitglied im Verein.

# Kampfradler

Warum ist dieser Streit so giftig?

In den Niederlanden gab es denselben Streit beim Radwegebau.
Die Infrastruktur dort folgt dem Prinzip "all ages and abilities":
Ein Radweg muss für Achtjährige und Achtzigjährige sicher sein.

Gegen dieses Prinzip wehren sich ausgerechnet die Leute, die das Radfahren groß gemacht haben.
Die Kampfradler, die jahrzehntelang auf schlechten Radwegen gefahren sind und das Rad als Zukunft propagiert haben,
beschweren sich jetzt über Mischverkehr, verschwenkte Kreuzungen
und ein Designtempo von 18 km/h statt 30 km/h.
Sie haben recht, dass diese Wege für sie langsamer sind.
Sie waren aber nie die Zielgruppe.

Dasselbe passiert gerade in der IT.
Eine bestimmte Sorte Open-Source-Engagement war unverzichtbar für die Entstehung der Bewegung.
Sie definiert sich über das Schreiben von Code.
Und das Schreiben von Code wird mittelfristig keine Aufgabe für Menschen mehr sein, mit Ausnahmen, die seltener werden.

Was bleibt, habe ich in [Software generieren]({{< relref "2026-12-03-software-mit-llms-generieren" >}}) beschrieben:
Anforderungen erkennen, Architektur und Datenmodelle entwerfen, Interfaces und Test Boundaries festlegen,
Dependencies auswählen und das Ergebnis gegen die Spec prüfen.
Das ist viel Arbeit, und es ist menschliche Arbeit.
Es ist nur eine andere als die, über die sich viele Entwickler definieren.

Wer seine Identität angegriffen sieht, verhandelt nicht.
Darum reden die beiden Seiten nicht mehr miteinander.

# Fragen und Antworten

## Ist der Fork nicht eine Lizenzverletzung?

Nein.
Gitea steht unter der MIT-Lizenz, Forgejo bis 9.0 ebenfalls, seit 9.0 unter der GPL 3.0.
Beide erlauben ausdrücklich, zu forken und selbst weiterzuentwickeln.

Nett zu sein steht nicht in der Lizenz.
Das ist eine soziale Norm, und sie ist wichtig, aber juristisch nicht erzwingbar.

## Und was wäre die Lösung gewesen?

Vermutlich keine, die beide Seiten zufriedenstellt.
Das ist der Kern einer Tragödie.

Forgejo hätte die Findings als Fakten annehmen und die Fixes als unverbindliche Hinweise behandeln können,
ohne seine Regel aufzugeben.
Viktor hätte sich die Deadline und den Ton sparen können.
Wer meint, eine Deadline in die Feiertage legen zu müssen, kann auch gleich Full Disclosure machen.
Dann kann sich wenigstens jeder Betreiber selbst helfen.

---

Antigone und Kreon haben beide recht, und am Ende sind fast alle tot.
Bei Forgejo sind es vorerst nur die Actions.
