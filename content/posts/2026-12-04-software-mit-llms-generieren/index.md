---
author: isotopp
date: "2026-12-04T13:00:00Z"
feature-img: assets/img/background/rijksmuseum.jpg
title: "Software generieren"
description: "Die Textfassung meines NetUSE-Vortrags über LLMs, Coding Agents und überprüfbare Software."
draft: true
toc: true
tags:
  - lang_de
  - ai
  - llm
  - software engineering
  - erklaerbaer
  - talk
---

Das ist die Textfassung meines Freitagsvortrags bei NetUSE am 4. Dezember 2026.
Es geht um die Frage, wie ich Software mit einem Sprachmodell entwickle und woran ich erkenne, dass ich hinterher die Software habe, die ich haben wollte.

![Titelfolie. Software generieren mit LLMs, Harnesses und automatisch generiertem Code.](llms-for-software.01.png)

Gib dieselbe Spezifikation zweimal in die Entwicklung und du bekommst zwei Programme.
Das klappt mit zwei Teams und auch mit demselben Modell in zwei Sitzungen.
Welche Version nimmst du? Woran erkennst du, dass sie die Aufgabe löst? Was muss passieren, bevor du sie in Produktion lässt?

Für einen Product Owner sind das gewöhnliche Fragen.
Interessant wird es, wenn ich allein vor einem Rechner sitze und sie plötzlich selber beantworten muss.

## Ein Schnelldurchlauf

![Eine Eingabe wird in Tokens zerlegt. Darunter ist ein Embedding-Vektor schematisch dargestellt.](llms-for-software.03.png)

Was ich eintippe, zerlegt ein Tokenizer in Tokens. Das können ganze Wörter, Wortteile oder Satzzeichen sein.
Je nach Sprache und Tokenizer braucht derselbe Text unterschiedlich viele Tokens.
Das Modell ordnet den Tokens Vektoren zu und berücksichtigt ihre Position in der Eingabe.
Mit Attention kann es Informationen von anderen Positionen in seine Berechnung einbeziehen. [Attention Is All You Need](https://arxiv.org/abs/1706.03762)

Ein Kontextfenster von 128.000 Tokens kann größenordnungsmäßig einen Roman aufnehmen.
Für die Arbeit im Repository gehen davon auch die Anweisungen, gelesene Dateien, Kommandoausgaben und die Antwort ab.
Ein einziger gescheiterter Testlauf kann mehrere Seiten davon verbrauchen.

![Ein API-Aufruf enthält die bisherige Unterhaltung mit Rollen für System, Nutzer und Assistent.](llms-for-software.05.png)

Eine *Completion* war einmal wörtlich eine Vervollständigung. Ich schreibe den Anfang eines Satzes und das Modell schreibt weiter.
Bei einem Chat ist die passende Fortsetzung einer Frage oft eine Antwort. Die Mechanik ist dieselbe.
Das Modell berechnet mögliche nächste Tokens und wählt je nach Einstellung daraus aus.
Es kann dieselbe Frage verschieden beantworten und auch bei fehlenden Informationen zu einer plausiblen Antwort kommen.
Wenn es sich im ersten Absatz irrt, geht dieser Absatz bereits in die Berechnung des zweiten ein.

Der Dialog entsteht dadurch, dass die Anwendung den Verlauf für den nächsten Aufruf wieder bereitstellt.
Sie kann ihn als Liste von Nachrichten mitschicken oder einen beim Anbieter gespeicherten Verlauf verwenden.
Wenn ich bei einem Chat auf „Neu generieren“ klicke, bekommt das Modell wieder den Verlauf bis zu der Stelle, an der es einsetzen soll.

![Prefill und Decoding. Die Kurve zeigt, wie die Zeit bis zum ersten Token mit der Eingabelänge wachsen kann.](llms-for-software.06.png)

*Prefill* ist die Verarbeitung der Eingabe. Bei voller Attention wächst der Rechenaufwand für die Attention quadratisch mit der Eingabelänge.
*Decoding* ist die anschließende Ausgabe, Token für Token.
Auf einem einzelnen Rechner hängt das Decoding oft an der Speicherbandbreite, während Prefill mehr Rechenarbeit auf einmal erledigt.
Die Zeit bis zum ersten Token und die Tokens pro Sekunde danach beschreiben daher zwei verschiedene Wartezeiten.

![Der KV-Cache speichert Zwischenergebnisse für bereits berechnete Präfixe.](llms-for-software.08.png)

Ein Gespräch wächst meistens am Ende. Alles davor kann gleich bleiben.
Dann kann der Server die Key- und Value-Vektoren für diesen Anfang aus dem KV-Cache wiederverwenden und spart einen Teil des Prefills.
Nach dem Wechsel auf ein anderes Modell muss der neue Server wieder rechnen. Die alte Sitzung kann ich trotzdem fortsetzen, wenn der Harness den Verlauf passend überträgt.
Auch eine Pause kann den Cache kosten, je nachdem, wie lange der Anbieter ihn hält.

![Zum Kontext im Harness gehören neben dem Dialog auch Anhänge, Erinnerungen und Werkzeugaufrufe.](llms-for-software.09.png)

Wenn der Platz knapp wird, fassen manche Anwendungen den alten Verlauf zusammen. Das heißt *Compaction*.
Wenn ich Glück habe, steht die Begründung für eine Entscheidung noch drin. Wenn ich sie nächste Woche brauche, schreibe ich sie ins Repository.

## Was ein Harness tut

![Ein Harness verbindet das Modell über Werkzeugaufrufe mit einem versionierten Projektverzeichnis.](llms-for-software.10.png)

Im Chat kopiere ich den Traceback hinein und die vorgeschlagene Änderung wieder heraus.
Ein Harness wie Codex oder OpenCode kann dem Modell Zugriff auf die Werkzeuge im Projekt geben.
Der Agent kann selbst die betreffende Datei suchen, den Test starten und nach dem Fehler die nächste Datei lesen.
Damit kann er sich den Kontext für seine Aufgabe selbst beschaffen. [Ein Harness schließt die Schleife](/2026/10/14/ein-harness-schliesst-die-schleife/)

![Werkzeugaufrufe im Harness. Sandbox und Freigabe regeln, welche Kommandos ausgeführt werden.](llms-for-software.11.png)

Das Modell erzeugt den Werkzeugaufruf. Der Harness führt ihn aus und gibt bei einem Shell-Kommando zum Beispiel Exitstatus, Standardausgabe und Fehlerausgabe zurück.
Sandbox und Berechtigungen legen fest, wo der Agent lesen und schreiben darf und welche Aufrufe eine Freigabe brauchen.
Git hält die eingecheckten Zwischenstände fest.

![Eine Freigabeprüfung stoppt die Bereinigung eines Worktrees, weil sein Branch noch nicht im Integrationsbranch enthalten ist.](llms-for-software.12.png)

Hier wollte Codex nach einem Durchlauf einen Branch aufräumen.
Die Freigabeprüfung stellte fest, dass der Branch noch nicht im Integrationsbranch enthalten war, und hielt den Aufruf an.
Im nächsten Schritt prüfte Codex den Merge-Stand.
Mir ist lieber, der Harness beantwortet die Frage vor dem Löschen.

![Eine im Kontext gelesene Datei kann veralten. Worktrees geben parallelen Änderungen eigene Arbeitsverzeichnisse.](llms-for-software.13.png)

Wenn der Agent eine Datei liest und ich sie danach editiere, hat er unter Umständen noch den alten Inhalt im Kontext.
Dann sage ich ihm, welche Datei er neu lesen soll. Das gilt auch nach einem Merge.
Zwei Agenten, die gleichzeitig dieselbe Arbeitskopie benutzen, können das Problem ganz ohne mich erzeugen.
Mit [Git Worktrees](/2026/09/09/git-worktrees/) hat jeder Agent eigene ausgecheckte Dateien und arbeitet in seinem Branch. Was sich überschneidet, klären wir beim Merge.

![Die AGENTS.md gibt Projektregeln vor. Skills und MCP-Werkzeuge liefern bei Bedarf weitere Anweisungen oder Zugriff.](llms-for-software.14.png)

In die `AGENTS.md` gehört, was ein Agent für die Arbeit in genau diesem Repository braucht.
Wie starte ich die Tests? Welche Verzeichnisse gehören wem? Was muss vor einem Merge grün sein?
Eine Anleitung für Commit-Nachrichten brauche ich erst, wenn ein Commit ansteht. Dafür gibt es einen Skill.
Seine kurze Beschreibung sagt, wann der Harness den Rest laden soll.

Das nennt man als Suchbegriff *Progressive Disclosure*. Der Agent beginnt mit der Aufgabe und den Projektregeln und liest gezielt nach.
Wenn das Ticket in Jira liegt, kann ihm der Harness dafür ein Werkzeug anbieten.
Das Model Context Protocol (MCP) beschreibt, wie die Anwendung solche Werkzeuge findet und aufruft. [MCP-Spezifikation](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

## Modelle machen Fehler

![Testgetriebene Entwicklung. Ein Test schlägt zuerst fehl und wird mit der Implementierung grün.](llms-for-software.16.png)

Wenn ein Agent Code schreibt, will ich vorher sehen, woran er merkt, dass er fertig ist.
Er schreibt einen Test für das zugesagte Verhalten und führt ihn aus.
Der Test soll am fehlenden Verhalten scheitern. Wenn er schon grün ist oder nur der Testaufbau kaputt ist, habe ich den Nachweis noch nicht.
Dann implementiert der Agent die Änderung und führt den Test erneut aus.

Ich kann einen Test oft schneller beurteilen als den Code, den er prüft.
„Ein leerer Cluster ergibt eine leere Datei“ kann ich mit jemandem besprechen, der die Implementierung nie gesehen hat.
Ob die Datei im Code über einen Thread, eine Schleife oder drei Hilfsfunktionen entsteht, kann ich später klären.

![Architekturregeln prüfen Abhängigkeiten. Mutation Testing prüft, ob Tests eine absichtliche Codeänderung bemerken.](llms-for-software.18.png)

Tests sind ein Beispiel für ein *Quality Gate*. Ein Typprüfer kann eine Änderung zurückweisen, ein API-Check eine inkompatible Schnittstelle melden.
ArchUnit oder Import Linter kann prüfen, dass die Domäne keine Infrastrukturmodule importiert.
Eine Deployment-Policy kann Root-Rechte für einen Container untersagen. Für eine feste Last kann ich eine Obergrenze für die Laufzeit angeben.

Mit Mutation Testing prüfe ich die Tests. Ein Werkzeug kehrt zum Beispiel eine Bedingung im Programm um und führt die Suite aus.
Bleibt sie grün, ist die Frage, ob der betreffende Fall überhaupt abgedeckt ist.
Ein Test, der bei keiner relevanten Veränderung rot wird, hilft beim Abnehmen wenig.

![Der Folienablauf zeigt einen gewöhnlichen Entwicklungszyklus mit wiederholten Prüfungen.](llms-for-software.20.png)

„Aber das machen wir doch schon. Wir haben CI, Tests und SonarQube.“

Ja. Ich kann denselben Entwicklungsprozess mit einem Team aus null Leuten fahren.
Den Code liefert das Modell. Ich sitze da wie ein Product Owner und stelle fest, dass „mach mal“ auch in dieser Konstellation eine schlechte Spezifikation ist.

![Eine Gegenüberstellung von Anweisungen in AGENTS.md und ausführbaren Prüfungen, etwa Architekturregeln und Akzeptanztests.](llms-for-software.21.png)

Ich kann „halte dich an unsere Architektur“ in die `AGENTS.md` schreiben. Wenn ich die erlaubten Abhängigkeiten ausdrücken kann, kann die CI sie auch prüfen.
Dasselbe gilt für zulässige Dependencies und die Kompatibilität eines API-Updates.
Je konkreter die Anforderung, desto leichter kann ich sie von der Implementierung getrennt prüfen.

![Vom Coder zum PM oder PO. Spezifikationen schreiben und Code lesen.](llms-for-software.22.png)

Seit Februar habe ich in diesen Projekten praktisch keinen Code mehr selbst geschrieben.
Ich lese mehr Code als früher, vor allem Tests. Einen großen Teil der Arbeit verbringe ich damit, das gewünschte Verhalten zu klären.
Sebastian Bergmann hat mir dazu Freeman und Pryce empfohlen. Ihr Buch zeigt an einem durchgehenden Beispiel, wie Tests auch den Entwurf eines Programms leiten. [Growing Object-Oriented Software, Guided by Tests](https://growing-object-oriented-software.com/)

![Für ein einzelnes Projekt ist eine Auswahl der Prüfungen meist genug.](llms-for-software.23.png)

Ich fahre das volle Programm zu Hause natürlich nicht.
Für eine Kata reicht mir weniger als für einen Dienst, den andere Leute betreiben.
Wenn ein Container ins Spiel kommt, kann ich gezielt das Image prüfen. Für einen kleinen CLI-Befehl bringt mir meist ein guter Test am Ein- und Ausgang mehr.

## Ein Durchlauf mit OpenCode

![OpenCode als Oberfläche, Strata als lokaler Modellserver und ein Beispiel für eine Antwort.](llms-for-software.26.png)

Ich habe die [ZooKeeper-Kata](/2026/08/19/service-discovery-mit-zookeeper/) ein paar Mal mit unterschiedlichen Setups durchgespielt.
Beim lokalen Durchlauf war [OpenCode](https://opencode.ai/) der Harness. [Strata](https://github.com/Niko1221/Strata) führte eine quantisierte Ausgabe von [Qwen3.8-Flash-Next](https://huggingface.co/unsloth/Qwen3.8-Flash-Next-GGUF) von Unsloth aus.
Der Server registriert laufende Dienste in ZooKeeper. Der Client beobachtet den Cluster und hält eine Datei mit den Adressen aktuell.

![Die Git-Historie zeigt kleine Änderungen, Merge-Commits und die Begründung für die Voreinstellung beim Timeout.](llms-for-software.27.png)

Hier sieht man einen Ausschnitt aus der Git-Historie.
Die Arbeit lief teilweise parallel in Worktrees. Nach ein paar Minuten gab es oft den nächsten Commit.
An der Nachricht rechts kann ich später noch lesen, warum der Client ohne `--zktimeout` die früheren Voreinstellungen behält.

![Der generierte Client startet einen Watch-Loop, rendert die erste Datei und behandelt Verbindungswechsel.](llms-for-software.28.png)

Das hier ist der generierte Client. Er liest beim Start die Mitglieder, schreibt die Datei und wartet dann auf Änderungen.
Die Kommentare erklären Fälle aus der Spezifikation, etwa warum ein fehlgeschlagener erster Schreibvorgang den Start scheitern lässt.
Das ist Code, den ich lesen und warten kann.

![Zwei generierte Tests prüfen den Start mit leerem Cluster und die genaue Ausgabe eines befüllten Clusters.](llms-for-software.29.png)

Was heißt „leerer Cluster“? Der Cluster existiert, hat aber keine Mitglieder.
In `zktest` legt der Client dafür beim Start eine leere Datei an und läuft weiter.
Wer die Datei liest, kann den leeren Cluster so von einem Client unterscheiden, der noch gar nichts geschrieben hat.
Der Test prüft die Datei, den ersten Schreibvorgang und den weiterlaufenden Prozess.
Beim gefüllten Cluster erwartet der zweite Test die Ausgabe bytegenau, einschließlich Zeilenenden und Sortierung.
Das sind die Tests, die ich selber dafür schreiben würde.

![Im Verzeichnis developer liegen die datierten Epics mit User Stories, Tickets und Review sowie das gemeinsame Glossar.](llms-for-software.30.png)

In `zktest` hat jedes Epic unter `developer/` ein datiertes Verzeichnis mit `user-stories.md`, `tickets.md` und `code-review.md`.
In `developer/GLOSSARY.md` stehen die Fachbegriffe.
OpenCode hat die Dateien bei einem späteren Durchlauf wiedergefunden und daraus gelesen, was wir beim letzten Mal entschieden hatten.
Für mich erfüllen sie denselben Zweck. Ich kann die Entscheidung nachlesen, ohne den Chat zu suchen.

![Ein Commit-Skill beschreibt, wann er geladen wird, wie Änderungen aufzuteilen sind und was in die Nachricht gehört.](llms-for-software.32.png)

Warum braucht es dafür einen Git-Skill? Das Modell kann doch Git.
Mich interessiert, ob es mehrere Änderungen sinnvoll trennt und in der Nachricht erklärt, wozu die Änderung dient.
Das ist meine Arbeitsweise, und die steht in dem Skill.

![Die kleine Auswahl an Skills für Commits, Prosa, TDD und den Entwicklungsablauf.](llms-for-software.33.png)

Für diesen Durchlauf brauchte ich vor allem den Commit-Skill, meine Orwell-Regeln für Prosa, TDD und den Ablauf für die Entwicklung.
Die sechs Regeln von Orwell allein lassen jede Geschichte wie technische Dokumentation klingen. Darum steht im Skill auch, wie ich sie anwenden will.
Für TDD und die Interviews verwende ich Skills aus [Matt Pococks Sammlung](https://github.com/mattpocock/skills).

## Vom Gespräch zu Tickets

![Der Specialization Workflow beginnt mit einem Interview und bestätigt User Stories vor der Ticketplanung.](llms-for-software.34.png)

Mein *Specialization Workflow* beginnt mit einem Gespräch. Was will ich bauen? Wer benutzt es? Was soll bei einem leeren Cluster passieren?
Manchmal lasse ich das Modell mit `grill-me` oder `grill-with-docs` nachfragen.
Aus dem Gespräch schreibt der Agent User Stories und schlägt Abnahmetests vor.
Die Stories lese und bestätige ich, bevor der Agent Tickets daraus macht. Der Testvorschlag zeigt oft, welche Entscheidung noch fehlt.

![Der Ticketgraph der ZooKeeper-Service-Registry zeigt zwei parallele Arbeitswellen und spätere Folgetickets.](llms-for-software.35.png)

Die Tickets legen den Zuschnitt der Implementierung fest. Welche Dateien fasst ein Ticket an? Was muss vorher fertig sein? Wo kann ich das Verhalten testen?
Im ZooKeeper-Epic konnten Grundgerüst und Ausgabeformatierung gleichzeitig entstehen. Danach konnten Serverregistrierung und Clientüberwachung parallel laufen.
Die Nutzungsdokumentation brauchte beide. Das spätere Timeout-Ticket lief allein, weil es die Verbindungsfunktion für fünf Unterkommandos änderte.

Der Review hatte zwei langsame Tests gefunden. Ein versteckter Schalter hätte sie beschleunigt. Ich wollte, dass auch Aufrufer die Wartezeit setzen können.
Daraus wurde die User Story für `--zktimeout`. Die beiden Tests brauchten mit dem Flag 0,34 und 0,28 Sekunden, vorher jeweils gut fünf. Ohne Flag blieben die Voreinstellungen erhalten.

![Der Ablauf führt vom Dialog über Stories und Tickets zu Tests, Implementierung, Prüfung und Abnahme.](llms-for-software.36.png)

So wird eine vage Idee schrittweise zu etwas, das ich prüfen kann.
Nach den Stories weiß ich, welches Verhalten ich abnehmen will. Nach den Tickets weiß ich, welche Änderungen parallel möglich sind.
Nach dem Merge lasse ich die Prüfungen auf dem gemeinsamen Stand laufen und lese den Review gegen die Stories.
Den Ablauf habe ich zuerst ausführlicher am [Server-Key-Injection-Projekt](/2026/08/23/llm-specialization-workflow/) beschrieben.

## Wenn der Agent falsch abbiegt

![Offene Fragen und Anmerkungen geben dem Modell Platz, Unsicherheit oder Alternativen festzuhalten.](llms-for-software.38.png)

„Erstelle die Spezifikation“ klingt, als solle am Ende auf jeden Fall eine fertige Spezifikation dastehen.
Wenn dem Modell eine Entscheidung fehlt, kann es sich eine ausdenken.
Ich lasse es deshalb bei Bedarf `OPEN QUESTIONS` und `NOTES` schreiben. Wo braucht es meine Entscheidung? Wo hat es eine Annahme getroffen oder eine Alternative gefunden?
Die Abschnitte muss ich vor der Freigabe lesen. Sonst hätte ich sie mir sparen können.

![Eine Race Condition dient als Ausgangspunkt, um konkurrierende Zugriffe im ganzen Projekt zu untersuchen.](llms-for-software.39.png)

Wenn ich eine Race Condition in Zeile 204 finde, kann ich dem Agenten sagen, er soll dort einen Lock einbauen.
Ich frage lieber, welche Schreibpfade dieselbe Datei gleichzeitig verändern können und welche Annahme in Zeile 204 scheitert.
Dann kann er die Fehlerklasse untersuchen und zeigen, ob sie an weiteren Stellen vorkommt.

![Nach einigen Feature-Runden folgen gezielte Reviews für die ganze Codebasis.](llms-for-software.40.png)

Nach drei bis fünf Feature-Runden halte ich an und lasse gezielt nach Duplikaten, fehlenden Tests oder unnötigen Abhängigkeiten suchen.
Die Tests können nach jedem Ticket grün sein, obwohl dieselbe Entscheidung inzwischen an fünf Stellen getroffen wird.
Für so einen Durchgang nehme ich einen frischen Kontext und gelegentlich ein anderes Modell.

![Ein großes Kontextfenster allein garantiert keinen zuverlässigen Zugriff auf alle enthaltenen Informationen.](llms-for-software.41.png)

Ein Kontextfenster von einer Million Tokens sagt mir, was hineinpasst.
Ob das Modell eine Anforderung in der Mitte eines langen Verlaufs noch zuverlässig heranzieht, ist eine andere Frage. [Lost in the Middle](https://arxiv.org/abs/2307.03172)

Wenn ein Agent lange gegen dieselbe falsche Annahme arbeitet, bekommt er seine bisherigen Fehlversuche bei jeder Fortsetzung wieder vorgelegt.
Ich kann dann vom letzten brauchbaren Stand neu anfangen. Dafür brauche ich den Commit, die betroffenen Dateien und die offene Frage.
In einer langen Sitzung mache ich das auch, bevor die Compaction mir die Auswahl abnimmt.

![Die Folie zur Kontexthygiene ordnet veralteten Dateien, Fehlannahmen und technischer Schuld verschiedene Eingriffe zu.](llms-for-software.44.png)

Bei einer veralteten Datei reicht erneutes Lesen.
Bei einer falschen Annahme benenne ich die Annahme und lasse prüfen, wo sie gilt.
Bei einer festgefahrenen Sitzung lohnt sich ein Neustart. Für technische Schulden hilft ein Review der Codebasis.
Die Eingriffe lösen verschiedene Probleme. Ein neuer Chat räumt keine Duplikate im Repository auf.

![Drei Formen der Qualitätssicherung im Vergleich. Regelbasierte Gates, Modellreviews und menschliche Freigabe.](llms-for-software.45.png)

Bei einem Review in `zktest` vermutete das Modell, dass der Client nach einem Verbindungsabbruch keine Änderungen mehr sehen würde.
Der Versuch zeigte, dass die Watches tatsächlich weg waren. Der Client erholte sich trotzdem, weil die Bibliothek ihn beim Abbruch bereits geweckt hatte.
Wir haben das Aufwachen beim Wiederverbinden ausdrücklich eingebaut.
Der Integrationstest war auch ohne die Änderung grün. Erst der gezielte Test wurde rot, wenn der neue Aufruf fehlte.

Das Review hat eine Frage gefunden. Der Test prüft eine konkrete Eigenschaft.
Ich entscheide, ob diese Eigenschaft zum Vertrag gehört und ob wir uns auf das Verhalten der Bibliothek verlassen wollen.
Alle drei haben hier etwas beigetragen.

## Projekte und Kosten

![Die Folie stellt den Verbrauch des Codex-Abos dem lokalen Lauf auf einem MacBook Pro gegenüber.](llms-for-software.47.png)

Beim lokalen ZooKeeper-Durchlauf lief das Modell auf einem MacBook Pro mit M5 Max und 128 GB RAM. Das Gerät kostete rund 5.500 Euro.
In einem Ausschnitt zeigte Strata etwa 1.400 Tokens pro Sekunde im Prefill und 92, 108 und 114 Tokens pro Sekunde beim Decoding.
Spezifikation, Planung und Implementierung liefen lokal durch. Ich habe trotzdem öfter gewartet, als mir lieb war.

Die Codex-Variante verbrauchte etwa 80 Prozent eines Wochenkontingents meines privaten 20-Dollar-Abos.
Grob die Hälfte des Verbrauchs ging in die User Stories, weniger als ein Fünftel in die Codegenerierung.
Mit fünf Dollar pro Woche gerechnet entspricht das etwa vier Dollar vom Abo. Für einen API-Preis müsste ich denselben Lauf separat abrechnen.
Meine Arbeitszeit fehlt in beiden Rechnungen. Die habe ich vor allem in die Spezifikation und die Abnahme gesteckt.

![Die drei Projekte des Vortrags. ZooKeeper Service Discovery, SSH Key Injection und gonn.](llms-for-software.48.png)

Die ZooKeeper-Kata ist klein genug, dass ich sie mehrmals bauen kann.
Bei Server Key Injection ging es um einen Dienst für kurzlebige SSH-Zertifikate.
Und mit `gonn` wollte ich sehen, ob der Ablauf auch für etwas Größeres taugt. Das ist mein Versuch, den Usenet-Server INN in Go als einzelnes Binary neu zu bauen.
Schon der News-Transit hatte Tickets für Annahme, Speicherung, Weiterleitung und Wiederanlauf.
Die erste Umsetzung dauerte ungefähr zwei Abende und verbrauchte etwa zwei Wochenkontingente.

Morgen kann ich die ZooKeeper-Spezifikation einem anderen Modell geben. Es wird vermutlich anderen Code schreiben.
Wenn der Cluster leer ist, will ich dieselbe leere Datei sehen.
Dafür habe ich einen Test.
