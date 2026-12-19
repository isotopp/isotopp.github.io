---
author: isotopp
date: "2026-12-03T03:04:05Z"
feature-img: assets/img/background/rijksmuseum.jpg
title: "Software generieren"
description: "Die Textfassung meines NetUSE-Vortrags über LLMs, Coding Agents und überprüfbare Software."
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
[Die Aufzeichnung des Vortrags gibt es auf YouTube.](https://youtu.be/8F_Tfmy7J3k)
Es geht um die Frage, wie ich Software mit einem Sprachmodell entwickle und woran ich erkenne, dass ich hinterher die Software habe, die ich haben wollte.

![Titelfolie. Software generieren mit LLMs, Harnesses und automatisch generiertem Code.](llms-for-software.001.webp)

Gib dieselbe Spezifikation zweimal in die Entwicklung und du bekommst zwei Programme.
Das klappt mit zwei Teams und auch mit demselben Modell in zwei Sitzungen.
Welche Version nimmst du? Woran erkennst du, dass sie die Aufgabe löst? Was muss passieren, bevor du sie in Produktion lässt?

Für einen Product Owner sind das gewöhnliche Fragen.
Interessant wird es, wenn ich allein vor einem Rechner sitze und sie plötzlich selber beantworten muss.

## Ein Schnelldurchlauf

![Eine Eingabe wird in Tokens zerlegt. Darunter ist ein Embedding-Vektor schematisch dargestellt.](llms-for-software.003.webp)

Was ich eintippe, zerlegt ein Tokenizer in Tokens. Das können ganze Wörter, Wortteile oder Satzzeichen sein.
Je nach Sprache und Tokenizer braucht derselbe Text unterschiedlich viele Tokens.
Das Modell ordnet den Tokens Vektoren zu und berücksichtigt ihre Position in der Eingabe.
Mit Attention kann es Informationen von anderen Positionen in seine Berechnung einbeziehen. [Attention Is All You Need](https://arxiv.org/abs/1706.03762)

Ein Kontextfenster von 128.000 Tokens kann größenordnungsmäßig einen Roman aufnehmen.
Für die Arbeit im Repository gehen davon auch die Anweisungen, gelesene Dateien, Kommandoausgaben und die Antwort ab.
Ein einziger gescheiterter Testlauf kann mehrere Seiten davon verbrauchen.

![Ein API-Aufruf enthält die bisherige Unterhaltung mit Rollen für System, Nutzer und Assistent.](llms-for-software.005.webp)

Eine *Completion* war einmal wörtlich eine Vervollständigung. Ich schreibe den Anfang eines Satzes und das Modell schreibt weiter.
Bei einem Chat ist die passende Fortsetzung einer Frage oft eine Antwort. Die Mechanik ist dieselbe.

![Ein Modell kann dieselbe Aufgabe unterschiedlich lösen und eine Antwort erzeugen, obwohl Informationen fehlen.](llms-for-software.006.webp)

Das Modell berechnet mögliche nächste Tokens und wählt je nach Einstellung daraus aus.
Es hat kein Backtracking – wenn es sich erst einmal auf ein Token comitted hat, dann bestimmt dieses Token die möglichen folgenden Token mit.
Falls die Antwort dadurch falsch abbiegt, gibt es keine Möglichkeit, zurück zu gehen und noch einmal neu anzufangen.

Die Auswahl des nächsten Token ist gewichtet zufällig (*topk*).
Das Modell kann also dieselbe Frage verschieden beantworten und auch bei fehlenden Informationen zu einer plausibl aussehenden, aber sachlich falschen Antwort kommen.
Wenn es sich im ersten Absatz irrt, geht dieser Absatz bereits in die Berechnung des zweiten ein.

Der Dialog entsteht dadurch, dass die Anwendung den Verlauf für den nächsten Aufruf wieder bereitstellt.
Sie kann ihn als Liste von Nachrichten mitschicken oder einen beim Anbieter gespeicherten Verlauf verwenden.
Wenn ich bei einem Chat auf „Neu generieren“ klicke, bekommt das Modell wieder den Verlauf bis zu der Stelle, an der es einsetzen soll.

![Prefill und Decoding. Die Kurve zeigt, wie die Zeit bis zum ersten Token mit der Eingabelänge wachsen kann.](llms-for-software.007.webp)

*Prefill* ist die Verarbeitung der Eingabe. Bei voller Attention wächst der Rechenaufwand für die Attention quadratisch mit der Eingabelänge.
*Decoding* ist die anschließende Ausgabe, Token für Token.
Auf einem einzelnen Rechner hängt das Decoding oft an der Speicherbandbreite, während Prefill mehr Rechenarbeit auf einmal erledigt.
Die Zeit bis zum ersten Token und die Tokens pro Sekunde danach beschreiben daher zwei verschiedene Wartezeiten.

Wenn wir die Speicherbandbreite unseres Rechners kennen (NVidia DGX Spark: 256 GB/s, M5max: 620 GB/s), dann können wir den aktiven Teil des Modells betrachten und ausrechnen, wie viele *Decoding* Token pro Sekunde wir erwarten können.

Qwen3.8-27b-dense belegt mit 4 Bit Quantisierung ca. 16-17 GB Speicher, und weil es dense ist, werden die auch pro Token einmal umgegraben. 620 GB/s geteilt durch 17 GB Umgrabung pro Token sind also ~36 Tok/s als Limit.

Bei "Mixture of Experts" (MoE) Modellen ist die Abschätzung ein wenig komplizierter. Hier muss pro Token nur ein Teil der Modellgewichte gelesen werden.

Das ältere Qwen3.6-35B-A3B besitzt insgesamt 35 Milliarden Parameter, von denen pro Token ca. 3 Milliarden aktiv sind (A3B = Active 3 Billion). Pro Layer werden 8 von 256 Experten ausgewählt, hinzu kommt ein permanent aktiver Shared Expert.

Bei 4 Bit Quantisierung entsprechen die aktiven Gewichte einschließlich Quantisierungs-Overhead grob 1,8-2 GB. Damit ergibt sich auf dem M5 Max ein theoretisches Bandbreitenlimit von 310-344 Tok/s.

In der Praxis erreichen Benchmarks bei kurzem Kontext auf einem M5max etwa 100-125 Tok/s.

![Der KV-Cache speichert Zwischenergebnisse für bereits berechnete Präfixe.](llms-for-software.009.webp)

Ein Gespräch wächst meistens am Ende. Alles davor kann gleich bleiben.

Dann kann der Server die Zwischenrechnungen für diesen Anfang speichern und wiederverwenden. Das passiert im KV-Cache, und spart einen Teil des Prefills.

Wenn wir im Chat das Modell wechseln oder den Chat lange genug unterbrechen, dann steht der KV-Cache nicht zur Verfügung.

Ich kann zwar die Session fortsetzen, aber sie muss mindestens einmal von Anfang an neu gerechnet werden – die erste Frage nach einem Modellwechsel oder einer langen Pause ist langsam und teuer.


![Zum Kontext im Harness gehören neben dem Dialog auch Anhänge, Erinnerungen und Werkzeugaufrufe.](llms-for-software.011.webp)

In einem modernen Harness steht nicht nur Chat, sondern noch viel mehr, weil das Modell Dateien einlesen, Dienste befragen und andere Sachen machen kann.

Der Context kann schnell sehr groß werden und an die Grenze des Context Window für das Modell stoßen.

Der Context wird dann zusammengefasst. Das heißt *Compaction*. Wie der Context danach wirklich aussieht ist für uns nicht mehr reproduzierbar: Es ist nicht mehr der Chatverlauf, sondern seine Zusammenfassung.

Wir sollten so arbeiten, dass eine Compaction nie notwendig wird, also eher neue Sessions anfangen bevor die Compaction zuschlägt. Stattdessen sollten wir Artefakte, Entscheidungen oder Hintergründe in Dateien im Repository für das Projekt ablegen, und dem Modell sagen, was wo steht.

## Was ein Harness tut

![Ein Harness verbindet das Modell über Werkzeugaufrufe mit einem versionierten Projektverzeichnis.](llms-for-software.012.webp)

Wenn ich ein LLM in einem Chat verwende, dann habe ich als Speicher nur den Context.
(Das stimmt nicht ganz, in einigen Chats kann ich etwa Google oder Microsoft Cloud Stores integrieren und habe dann auch so etwas wie ein Dateisystem.)

Verwende ich ein LLM in einem Harness wie Codex, Claude Code, OpenCode, Pi, oder Antigravity, dann kann ich dem Modell Zugriff die Dateien im Projektbaum und auf die Werkzeuge im Projekt geben.

Der Agent kann selbst die betreffende Datei suchen, den Test starten und nach dem Fehler die nächste Datei lesen.
Damit kann er sich den Kontext für seine Aufgabe selbst beschaffen. [Ein Harness schließt die Schleife](/2026/10/14/ein-harness-schliesst-die-schleife/)

![Werkzeugaufrufe im Harness. Sandbox und Freigabe regeln, welche Kommandos ausgeführt werden.](llms-for-software.013.webp)

Das Modell erzeugt den Werkzeugaufruf. Der Harness führt ihn aus und gibt bei einem Shell-Kommando zum Beispiel Exitstatus, Standardausgabe und Fehlerausgabe zurück.

Sandbox und Berechtigungen legen fest, wo der Agent lesen und schreiben darf und welche Aufrufe eine Freigabe brauchen.

Git hält die eingecheckten Zwischenstände fest.

Die meisten Tool-Aufrufe sind simpel, "ls", "cat", "sed" und dergleichen mehr. Dazu kommen projektspezifische Werkzeuge, "pytest", "ruff", "ty" oder "pyrefly".

Die Sandbox und eine Permission Policy legt hart fest, welche Werkzeuge der Agent aufrufen darf, und welche Dateien er lesen und schreiben darf. Will der Agent mehr, muss er fragen und jemand muss es ihm erlauben.

Das kann ich von Hand machen, aber das nervt, oder ein Approval Agent, also ein 2. LLM, das sich die gewünschte Aktion im Detail anschaut und dann ja oder nein sagt.

![Eine Freigabeprüfung stoppt die Bereinigung eines Worktrees, weil sein Branch noch nicht im Integrationsbranch enthalten ist.](llms-for-software.014.webp)

Hier wollte Codex nach einem Durchlauf einen Branch aufräumen.
Die Freigabeprüfung stellte fest, dass der Branch noch nicht im Integrationsbranch enthalten war, und hielt den Aufruf an.
Im nächsten Schritt prüfte Codex den Merge-Stand, erkannte den Fehler und korrigierte ihn.

![Eine im Kontext gelesene Datei kann veralten. Worktrees geben parallelen Änderungen eigene Arbeitsverzeichnisse.](llms-for-software.015.webp)

Sobald wir Files in einem Repo haben, ist der Context des Models ein Cache. Er kann veraltet sein, insondere, wenn die Datei am Agent vorbei direkt im Dateisystem geändert wird.

Ich muss dem Agent von Hand sagen, dass ich das getan habe, damit er davon weiß und die Datei er neu lesen kann.

Das gilt auch, wenn wir mehrere Agenten seitgleich auf demselben Repo arbeiten lassen: Zwei Agenten, die gleichzeitig dieselbe Arbeitskopie benutzen, können das Repo sehr effizient schreddern.

Mit [Git Worktrees](/2026/09/09/git-worktrees/) hat jeder Agent eigene ausgecheckte Dateien und arbeitet in seinem Branch. Was sich überschneidet, klären wir beim Merge.
Zum Glück ist das Modell in der Regel besser als ich darin, Git Surgery durchzuführen und Merge Conflicts zu lösen. 

![Die AGENTS.md gibt Projektregeln vor. Skills und MCP-Werkzeuge liefern bei Bedarf weitere Anweisungen oder Zugriff.](llms-for-software.016.webp)

In die `AGENTS.md` gehört, was ein Agent für die Arbeit in genau diesem Repository braucht.
Wie starte ich die Tests? Welche Verzeichnisse gehören wem? Was muss vor einem Merge grün sein?

Eine Anleitung für Commit-Nachrichten brauche ich erst, wenn ein Commit ansteht. Dafür gibt es einen Skill.
Seine kurze Beschreibung sagt, wann der Harness den Rest laden soll.

Das nennt man als Suchbegriff *Progressive Disclosure*.

Der Agent beginnt mit der Aufgabe aus dem Chat und den Projektregeln aus der `AGENTS.md` und lädt gezielt nur das nach, was er braucht.

Wenn das Ticket in Jira liegt, kann ihm der Harness dafür ein Werkzeug anbieten.
Das Model Context Protocol (MCP) beschreibt, wie die Anwendung solche Werkzeuge findet und aufruft. [MCP-Spezifikation](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)

(MCP sind meist langsamer und teurer als lokale Files im Repo. Es kann sehr sinnvoll sein, dem Modell mit einer SKill beizubringen, solche Dinge einmal bei Atlassian herunterzuladen und dann mit der lokalen Kopie zu arbeiten.)

![Der Agent lädt Dateien, Skills und Werkzeugergebnisse nach Bedarf in seinen Kontext.](llms-for-software.017.webp)

Die grundlegende Innovation ist, dass wir durch Tool Calls (Dateien lesen, Skills lesen, MCP verwenden) in der Lage sind, den Agent sich seinen Context selbst zusammenbauen zu lassen und auch auszuwählen, was in den Context geladen wird.
 
Damit der Agent diese Entscheidung sinnvoll treffen kann, ist es hilfreich, am Anfang einer Datei aufzuschreiben, was in der Datei steht und wozu sie hilfreich zu lesen ist. Bei Markdown bietet sich die Front Matter, der Teil zwischen der ersten und der zweiten `---`-Zeile dafür an.

`README.md` in einem Verzeichnis, die Paare von Dateiname und was drin ist enthalten sind auch hilfreich – wenn man sie regelmäßig auf Stand hält.

In jedem Fall kann der Agent mit wenig Aufwand zielsicher Entscheidungen treffen, welche Dateien er in seinen Context packen soll.

Gute Suchwerkzeuge (Apple `mdfind`, generell `ripgrep`, `ctags`, `gtags`, `ag` und andere) können sehr hilfreich sein, wenn sie dem Modell bekannt sind oder bekannt gemacht werden. In diesem Fall kann ich mit solche `README.md` indices oder Front Matter Updates vielfach sparen. 

## Modelle machen Fehler

![Testgetriebene Entwicklung. Ein Test schlägt zuerst fehl und wird mit der Implementierung grün.](llms-for-software.019.webp)

Nicht nur ich kann nicht coden, sondern das Modell auch nicht.

Wenn ein Agent Code schreibt, will ich also vorher sehen, woran er merkt, dass er fertig ist
.
Er schreibt einen Test für das zugesagte Verhalten und führt ihn aus.
Der Test soll am fehlenden Verhalten scheitern. Er muss also initial Rot sein.

Dann implementiert der Agent die Änderung und führt den Test erneut aus, und ändert seinen Code so lange bis der Test grün wird.

Ich kann einen Test oft schneller beurteilen als den Code, den er prüft.
„Ein leerer Cluster ergibt eine leere Datei“ kann ich mit jemandem besprechen, der die Implementierung nie gesehen hat.
Ob die Datei im Code über einen Thread, eine Schleife oder drei Hilfsfunktionen entsteht, kann ich später klären, oder mit anderen Tests fest nageln.

![Tests, Typprüfer, statische und dynamische Analyse und API-Kompatibilitätsprüfungen eignen sich als Quality Gates.](llms-for-software.020.webp)

Tests sind ein Beispiel für ein *Quality Gate*. Ein Compiler kann die Syntax checken, Typprüfer kann eine Änderung zurückweisen, ein API-Check eine inkompatible Schnittstelle melden.

Jedes deterministische System, das eine Metrik prüft, kann so ein Quality Gate sein.

Nichtsdestotrotz ist es so, dass man eine schlechtere Codebasis bekommt, wenn man ohne Pause neue Features in ein Projekt drückt ohne Innzuhalten und einmal nachzudenken. Das ist keine spezifische Eigenschaft von LLMs, sondern von jeder Softwareentwicklung.

Wir müssen also alle paar Epics einmal eine solche Pause zum Aufräumen einplanen, uns die Codebasis in Ruhe ansehen oder ansehen lassen, und dann entscheiden, auf welche Weise wir aufräumen müssen.

Dabei passiert das "ansehen lassen" auf jeden Fall mit einem frischen Context, idealerweise sogar mit einem anderen Modell.

![Domänentypen, Datenbank-Constraints und Zustandsautomaten verhindern ungültige Zustände.](llms-for-software.021.webp)

Quality Gates sind deterministische Systeme. Syntaxprüfer, Linter, Type Checker sollten jedem sofort einfallen.

Ein gutes Typsystem und Domain Types können dem Modell sehr auf die Sprünge helfen, besseren Code zu schreiben, weil illegale Werte im Domain Type nicht repräsentierbar sind. Immutable Value Objects und State Machines setzen auf derselben Idee in leicht anderen Anwendungskontexten auf: Gelesene Werte können nicht mutiert werden, und Kopien/neu erzeugte Werte sind leicht zu finden, illegale Zustandsübergänge sind unmöglich.

Database Constraints, Schema Validierung, und andere Durchsetzungn von Invarianten können denselben Effekt haben. Die Frage ist, ob man diese Invarianten auch zur Laufzeit sehen will, wo sie unter Umständen Performanceffekte haben können, und wie unlesbar der Code unter diesen Prüfungen wird.

![Architekturregeln prüfen Abhängigkeiten. Mutation Testing prüft, ob Tests eine absichtliche Codeänderung bemerken.](llms-for-software.022.webp)

ArchUnit oder Import Linter kann prüfen, dass die Domäne keine Infrastrukturmodule importiert.

Mit Mutation Testing prüfe ich die Tests. Ein Werkzeug kehrt zum Beispiel eine Bedingung im Programm um und führt die Suite aus.
Bleibt sie grün, ist die Frage, ob der betreffende Fall überhaupt abgedeckt ist.
Ein Test, der bei keiner relevanten Veränderung rot wird, hilft beim Abnehmen wenig.

![Deployment-Regeln und messbare Grenzen für Komplexität und Laufzeit. Ein Ratchet verhindert weitere Verschlechterung.](llms-for-software.023.webp)

Das führt zu der Idee von "Policy As Code".

Durch entsprechende Prüfungen oder Enforcements kann ich Dinge in der Test- oder Produktionsumgebung unmöglich machen, die ich dort auf gar keinen Fall sehen will.

Bei der Programmentwicklung kann ich etwas ähnliches machen und Metriken festlegen, die sich durch eine Änderung oder neue Funktionen nicht verschlechtern dürfen ("Ratchet Pattern").
Oder, falls ds unabdingbar ist, kann ich "Complexity Budgets" zuweisen, mit denen ich bestimmte Metriken (Funktionslänge, Schachtelungstiefe, Anzahl der Programmzweige pro Funktion, ...) prüfen und Limits erzwingen kann.

![Der Folienablauf zeigt einen gewöhnlichen Entwicklungszyklus mit wiederholten Prüfungen.](llms-for-software.024.webp)

„Aber das machen wir doch schon. Wir haben CI, Tests und SonarQube.“

Ja.

Nichts davon ist neu. Eine hoch automatisierte, hoch durchgemessene Entwicklungs- und Produktionsumgebung sollte auch heute schon alle diese Dinge tun.

Oder tut es vielleicht gar, wenn Dein Laden es drauf hat.

Der Unterschied ist, dass ein LLM von einem SonarQube Report nicht genervt ist, sondern die Findings dort als Hinweise auf notewendige Verbesserungen interpretiert, während menschliche Entwickler mit den Augen rollen.

Meine Situation ist jetzt eine andere als vorher: Ich bin ein Product Owner/Project Manager und bekomme von einem Team von Null Leuten einen Haufen Code. Ich muss jetzt entscheiden, ob der Code gut ist.

Wie kann ich wissen, ob mein Team die Spec korrekt umgesetzt hat? Wie kann ich wissen, ob die Spec korrekt ist?

Das ist keine allgemein neue Situation. Jeder PM/PO überall auf der Welt hat genau das als Berufsproblem. Es ist vielleicht für Dich, einen ehemaligen Entwickler, neu. Deine Aufgabe ist es, die Techniken eines PM/PO zu lernen und mit Deinem Entwicklerwissen zu kombinieren.

Das ist ein allgemeines Pattern der letzten zwei Dekaden, das jetzt eskaliert: Wir hatten DevOps, das Zusammenwachsen der Methodik von Development und Operations, und eine Formalisierung beider Domänen. Dann DevSecOps, und jetzt wird auch noch PM/PO da mit hinein gemerged.

![Eine Gegenüberstellung von Anweisungen in AGENTS.md und ausführbaren Prüfungen, etwa Architekturregeln und Akzeptanztests.](llms-for-software.025.webp)

Formalisiere was formalisiert werden kann.
Verifiziere, was verifiziert werden kann.

Ich kann „halte dich an unsere Architektur“ in die `AGENTS.md` schreiben. Das ist eine weiche Sperre – das LLM wird sich vermutlich meist an die Regeln halten.

Falls ich die Regeln aber auch durch Code erzwingen kann, dann kann ich sie als harte Schranke implementieren:
Wenn ich die erlaubten Abhängigkeiten ausdrücken kann, kann die CI sie auch prüfen.
Dasselbe gilt für zulässige Dependencies und die Kompatibilität eines API-Updates.

Je konkreter die Anforderung, desto leichter kann ich sie von der Implementierung getrennt prüfen.

![Vom Coder zum PM oder PO. Spezifikationen schreiben und Code lesen.](llms-for-software.026.webp)

Seit Februar habe ich in meinen privaten und beruflichen Projekten praktisch keinen Code mehr selbst geschrieben.

Ich lese mehr Code als früher, vor allem Tests.

Einen großen Teil der Arbeit verbringe ich damit, das gewünschte Verhalten zu klären.
Sebastian Bergmann hat mir dazu Freeman und Pryce empfohlen. Ihr Buch zeigt an einem durchgehenden Beispiel, wie Tests auch den Entwurf eines Programms leiten. [Growing Object-Oriented Software, Guided by Tests](https://growing-object-oriented-software.com/)

![Für ein einzelnes Projekt ist eine Auswahl der Prüfungen meist genug.](llms-for-software.027.webp)

Ich fahre das volle Programm zu Hause natürlich nicht.
Für eine Kata reicht mir weniger als für einen Dienst, den andere Leute betreiben.
Wenn ein Container ins Spiel kommt, kann ich gezielt das Image prüfen. Für einen kleinen CLI-Befehl bringt mir meist ein guter Test am Ein- und Ausgang mehr.

Je größer das Projekt ist, je mehr User Stories und Tests es umfasst, je mehr Dependencies es rein zieht, um so mehr Prüfungen muss ich formal einführen, um sicher zu stellen, dass alles auf Spur bleibt.

## Ein Durchlauf mit OpenCode

![Strata zeigt die Auslastung und den Durchsatz des lokalen Modells.](llms-for-software.031.webp)

Ich habe die [ZooKeeper-Kata](/2026/08/19/service-discovery-mit-zookeeper/) ein paar Mal mit unterschiedlichen Setups durchgespielt.

Beim diesem lokalen Durchlauf war [OpenCode](https://opencode.ai/) der Harness. [Strata](https://github.com/Niko1221/Strata) führte eine quantisierte Ausgabe von [Qwen3.8-Flash-Next](https://huggingface.co/unsloth/Qwen3.8-Flash-Next-GGUF) von Unsloth aus.

Die Zookeeper Kata stellt mit zwei CLI-Stubs eine Service Discovery nach, wie sie bei Booking in der Produktion läuft:

- Datenbankserver werden neu generiert, testen sich selbst, holen in der Replikation auf und melden sich zum Dienst. Der Server registriert seinen Dienst-Endpunkt (`<ipv4>:3306`) bei einem Zookeeper in einem Verzeichnis, das den Cluster spezifiziert.
- Client subscribe sich für ein Verzeichnis und holen sich bei Änderungen eine komplette Liste aller Endpunkte für diesen Cluster. Sie materialisieren diese Liste in einer lokalen Datei und on-connect wählen sie zufällig einen Endpunkt aus der Liste aus.

Auf diese Weise muss nicht für jeden Connect der Server befragt werden,
Änderungen propagieren sich durch das PubSub sofort,
und Datenbankserver können jederzeit aus dem Pool genommen werden oder neu in den Pool geschubst werden.

![Eine Anfrage in OpenCode neben der Anzeige des lokalen Modellservers.](llms-for-software.032.webp)

Strata führt das Modell aus, OpenCode gibt ihm die Aufgabe und die Werkzeuge im Projekt.
In Strata kann ich sehen, wie schnell der Rechner die Eingabe verarbeitet und wie schnell er anschließend ausgibt. OpenCode zeigt mir, was der Agent im Projekt daraus macht.

![OpenCode zeigt die Antwort auf die Anfrage zur ZooKeeper-Kata.](llms-for-software.033.webp)

![Die Git-Historie zeigt kleine Änderungen, Merge-Commits und die Begründung für die Voreinstellung beim Timeout.](llms-for-software.034.webp)

Hier sieht man einen Ausschnitt aus der Git-Historie.

Die Arbeit lief teilweise parallel in Worktrees und man kann das am Git-Baum erkennen.

Je nach Epic und Ticket passiert ein Commit alle paar Minuten, oder auch mal erst nach einer halben Stunde.

Die `git-commit` Skill sorgt dabei für sinnvolle Commit Messages, weil sie erklärt, warum eine Änderung gemacht wird, nicht was gemacht wurde.

![Der generierte Client startet einen Watch-Loop, rendert die erste Datei und behandelt Verbindungswechsel.](llms-for-software.035.webp)

Das hier ist ein Ausschnitt aus dem generierten Client.

Er liest beim Start die Mitglieder, schreibt die Datei und wartet dann auf Änderungen.

Die Kommentare erklären Fälle aus der Spezifikation, etwa warum ein fehlgeschlagener erster Schreibvorgang den Start scheitern lässt.

Das ist Code, den ich lesen und warten kann, und nicht der Slop-Horror, den man erwarten würde.

![Zwei generierte Tests prüfen den Start mit leerem Cluster und die genaue Ausgabe eines befüllten Clusters.](llms-for-software.036.webp)

Auch die generierten Tests sehen schlau aus.

Hier sieht man zwei generierte Tests, und kann, wenn man mit der Notation vertraut ist, auch verstehen, was da warum wie getestet wird.

Der Test prüft die Datei, den ersten Schreibvorgang und den weiterlaufenden Prozess.
Beim gefüllten Cluster erwartet der zweite Test die Ausgabe bytegenau, einschließlich Zeilenenden und Sortierung.
Das sind die Tests, die ich selber dafür schreiben würde.

![Im Verzeichnis developer liegen die datierten Epics mit User Stories, Tickets und Review sowie das gemeinsame Glossar.](llms-for-software.037.webp)

Ich habe eine `specialization-workflow` Skill, die eine bestimmte Arbeitsweise erzwingt - wir gehen von einem allgemeinen Freitext-Interview in eine Reihe von 
User Stories. Dann gehen wir von den User Stories, die beschreiben, WAS gemacht werden soll, zu den Tickets, die sagen, WIE das zu erfolgen hat und wie es strukturiert werden muss. Schließlich erfolgt die Codegenerierung und die Abnahme.

Das alles hinterlege ich im Repo als Entwicklungsgeschichte.

In `zktest` hat jedes Epic unter `developer/` ein datiertes Verzeichnis mit `user-stories.md`, `tickets.md` und `code-review.md`.

In `developer/GLOSSARY.md` stehen die Fachbegriffe.

Der Harness hat die Dateien bei einem späteren Durchlauf wiedergefunden und daraus gelesen, was wir beim letzten Mal entschieden hatten.

Für mich erfüllen sie denselben Zweck. Ich kann die Entscheidung nachlesen, ohne den Chat zu suchen.

Wir nennen das `specialization-workflow`, weil die Gegenstände unserer Arbeit sukzessive formaler werden: Von freier Unterhaltung zu mehr und mehr code-naher Notation, mit Aufschreiben der Anforderungen in der Sprache von Tests.  

![Ein Commit-Skill beschreibt, wann er geladen wird, wie Änderungen aufzuteilen sind und was in die Nachricht gehört.](llms-for-software.039.webp)

Ich verwende Skills. Sie halten fest, wie ich bestimmte Dinge haben will, ohne dass ich das jedesmal vom Urschleim her erklären muss.

Zum Beispiel `git-commit`: Warum braucht es dafür einen Git-Skill? Das Modell kann doch Git.

Mich interessiert, ob es mehrere Änderungen sinnvoll trennt und in der Nachricht erklärt, wozu die Änderung dient.

Das, und nicht wie git funktioniert, steht im Skill.

Die Front Matter sagt dem Model wieder, was hier drin ist und wann es zu laden ist.

Der Body sagt dann, wie ich den Commit haben will, formal und mit Beispiel.

![Die kleine Auswahl an Skills für Commits, Prosa, TDD und den Entwicklungsablauf.](llms-for-software.040.webp)

Für diesen Durchlauf brauchte ich vor allem den Commit-Skill, meine Orwell-Regeln für Prosa, TDD und den Ablauf für die Entwicklung.

Die sechs Regeln von Orwell allein lassen jede Geschichte wie technische Dokumentation klingen. Darum steht im Skill auch, wie ich sie anwenden will.

Für TDD und die Interviews verwende ich Skills aus [Matt Pococks Sammlung](https://github.com/mattpocock/skills).

Der `specialization-workflow` beschreibt meine Arbeitsweise.

## Vom Gespräch zu Tickets

![Der Specialization Workflow beginnt mit einem Interview und bestätigt User Stories vor der Ticketplanung.](llms-for-software.041.webp)

Mein *Specialization Workflow* beginnt mit einem Gespräch. Was will ich bauen? Wer benutzt es? Was soll bei einem leeren Cluster passieren?
Manchmal lasse ich das Modell mit `grill-me` oder `grill-with-docs` nachfragen.
Aus dem Gespräch schreibt der Agent User Stories und schlägt Abnahmetests vor.
Die Stories lese und bestätige ich, bevor der Agent Tickets daraus macht. Der Testvorschlag zeigt oft, welche Entscheidung noch fehlt.

![Der Ticketgraph der ZooKeeper-Service-Registry zeigt zwei parallele Arbeitswellen und spätere Folgetickets.](llms-for-software.042.webp)

Die Tickets legen den Zuschnitt der Implementierung fest. Welche Dateien fasst ein Ticket an? Was muss vorher fertig sein? Wo kann ich das Verhalten testen?
Im ZooKeeper-Epic konnten Grundgerüst und Ausgabeformatierung gleichzeitig entstehen. Danach konnten Serverregistrierung und Clientüberwachung parallel laufen.
Die Nutzungsdokumentation brauchte beide. Das spätere Timeout-Ticket lief allein, weil es die Verbindungsfunktion für fünf Unterkommandos änderte.

Der Review hatte zwei langsame Tests gefunden. Ein versteckter Schalter hätte sie beschleunigt. Ich wollte, dass auch Aufrufer die Wartezeit setzen können.
Daraus wurde die User Story für `--zktimeout`. Die beiden Tests brauchten mit dem Flag 0,34 und 0,28 Sekunden, vorher jeweils gut fünf. Ohne Flag blieben die Voreinstellungen erhalten.

![Der Ablauf führt vom Dialog über Stories und Tickets zu Tests, Implementierung, Prüfung und Abnahme.](llms-for-software.043.webp)

So wird eine vage Idee schrittweise zu etwas, das ich prüfen kann.
Nach den Stories weiß ich, welches Verhalten ich abnehmen will. Nach den Tickets weiß ich, welche Änderungen parallel möglich sind.
Nach dem Merge lasse ich die Prüfungen auf dem gemeinsamen Stand laufen und lese den Review gegen die Stories.
Den Ablauf habe ich zuerst ausführlicher am [Server-Key-Injection-Projekt](/2026/08/23/llm-specialization-workflow/) beschrieben.

## Wenn der Agent falsch abbiegt

![Was ein Modell aus seinen Gewichten kennt und was es aus dem aktuellen Kontext lernen muss.](llms-for-software.045.webp)

Ein Modell kennt Git und hat vielleicht schon Beispiele für *Outside-in TDD* gesehen.

Welches Verhalten mein ZooKeeper-Client beim Start verspricht, muss es im Projekt nachlesen.

Wenn ich wissen will, ob ein Modell eine Methode kennt, lasse ich sie erklären und an einem kleinen Beispiel anwenden. Einen bekannten Namen kann ich dann als kurze Anweisung verwenden.

![Ein kurzer Verweis auf eine bekannte Methode kann genügen. Beim Orwell-Skill stehen die sechs Regeln im Text.](llms-for-software.046.webp)

„Verwende Outside-in TDD nach GOOS“ reicht, wenn das Modell weiß, was Freeman und Pryce damit meinen, und ich die Umsetzung beurteilen kann.
Bei Orwells sechs Regeln reichte der Name in meinem Versuch nicht. Ich musste die Regeln einmal in den Skill schreiben.
Was wie eine Abkürzung klingt, muss sich an der Ausgabe bewähren.

![Offene Fragen und Anmerkungen geben dem Modell Platz, Unsicherheit oder Alternativen festzuhalten.](llms-for-software.047.webp)

Das Modell kann die Arbeit nicht verweigern.
Es ist gezwungen, eine Antwort zu liefern, selbst dann, wenn es das besser nicht tun sollte.

Das ist eine der Ursachen für das, was oft als "Halluzination" falsch benannt wird.

Es ist extrem hilfreich, dem Modell eine Chance zu geben, seine Entscheidungen zu dokumentieren, Alternativen vorzuschlagen oder nach mehr Eingaben zu fragen.

Ich mache das, indem ich ausdrücklich nach Offenen Fragen und Anmerkungen als Sektionen am Ende von Dateien frage. Auch Annahmen und Alternativen kann ich abfragen ("Gibt es externe Dependencies, die wir verwenden sollten, um uns die Entwicklungsarbeit zu ersparen?", "Gibt es Best Practices oder Kataloge von Anforderungen, di auf unser Problem zutreffen und die wir berücksichtigen sollten?").

Die Abschnitte muss ich vor der Freigabe lesen. Sonst hätte ich sie mir sparen können.

![Eine Race Condition dient als Ausgangspunkt, um konkurrierende Zugriffe im ganzen Projekt zu untersuchen.](llms-for-software.048.webp)

Manchmal werde ich beim Review im Code einen Fehler finden.
Es ist sehr wahrscheinlich, dass der Fehler nicht in einer Zeile steckt, sondern die Zeile repräsentativ für eine fehlende Annahme oder Unterspezifikation ist.

Weise ich eine Korrektur der Zeile an, fixiert sich das Modell auf diese Zeile und den Sonderfall dort.

Arbeite ich sokratisch, und frage "Was ist, wenn ..., zum Beispiel an der Stelle in ...?", dann geht das Modell das Problem in einem größeren Kontext an, und betrachtet auch die Spezifikation, und die daraus resultierenden Code-Stellen und fixt das Problem globaler.

Was genau das Verhalten ist, das ich sehen will.

![Nach einigen Feature-Runden folgen gezielte Reviews für die ganze Codebasis.](llms-for-software.049.webp)

Nach drei bis fünf Feature-Runden halte ich an und lasse gezielt nach Duplikaten, fehlenden Tests oder unnötigen Abhängigkeiten suchen.
Die Tests können nach jedem Ticket grün sein, obwohl dieselbe Entscheidung inzwischen an fünf Stellen getroffen wird.
Für so einen Durchgang nehme ich einen frischen Kontext und gelegentlich ein anderes Modell.

![Ein Review kann Code streichen, vorhandene Abstraktionen nutzen und die öffentliche API klein halten.](llms-for-software.050.webp)

Wenn ein Modell schnell Code liefert, wird die Frage dringender, welchen Code ich behalten will.
Brauche ich die neue Hilfsfunktion, oder kann die vorhandene denselben Fall abdecken? Braucht der Aufrufer dafür wirklich ein neues Flag?
Ein Review darf mit weniger Code und weniger Funktionen enden. Jede zusätzliche Option kostet bei Tests, Dokumentation und Betrieb Zeit.

![Ein großes Kontextfenster allein garantiert keinen zuverlässigen Zugriff auf alle enthaltenen Informationen.](llms-for-software.051.webp)

Ein Kontextfenster von einer Million Tokens sagt mir, was hineinpasst.
Ob das Modell eine Anforderung in der Mitte eines langen Verlaufs noch zuverlässig heranzieht, ist eine andere Frage. [Lost in the Middle](https://arxiv.org/abs/2307.03172)

Wenn ein Agent lange gegen dieselbe falsche Annahme arbeitet, bekommt er seine bisherigen Fehlversuche bei jeder Fortsetzung wieder vorgelegt.
Ich kann dann vom letzten brauchbaren Stand neu anfangen. Dafür brauche ich den Commit, die betroffenen Dateien und die offene Frage.
In einer langen Sitzung mache ich das auch, bevor die Compaction mir die Auswahl abnimmt.

![Nach einer unerwünschten Aktion kann ich den alten Dialog abbrechen oder vor der problematischen Antwort neu ansetzen.](llms-for-software.053.webp)

Ein Agent konnte in einem Durchlauf mangels Zugangsdaten nicht pushen und fing an, nach anderen SSH-Agenten auf dem Rechner zu suchen.
Da breche ich ab. Ein frischer Kontext räumt die bisherige Antwort aus dem Gespräch. Ob der Agent Zugang zu fremden Zugangsdaten hat, regeln die Berechtigungen.

![Widersprüchliche Anweisungen und wiederholte Fehlversuche können den nächsten Versuch beeinflussen. Bei bereits geschriebenem Code hilft ein Diff.](llms-for-software.054.webp)

Auch ohne unerwünschten Werkzeugaufruf kann ich mich festfahren. Im Verlauf stehen dann etwa zwei widersprüchliche Aufträge und drei Versuche, den ersten zu retten.
Ich nehme die aktuelle Anforderung und den letzten brauchbaren Stand mit in eine neue Sitzung.

Wenn der Agent schon Dateien geändert hat, lese ich den Diff. Ein neuer Chat macht Änderungen auf der Platte nicht rückgängig.

![Unabhängige Aufgaben und Reviews bekommen ihren eigenen Kontext. Komplexe Aufgaben werden geplant und in Teilaufgaben zerlegt.](llms-for-software.055.webp)

Bei unabhängigen Aufgaben und Reviews beginne ich mit einem frischen Kontext.

Eine größere Änderung lasse ich als Plan aufschreiben, lese ihn durch und gebe die Teilaufgaben in eigene Sitzungen oder an Subagenten, jeweils mit einem frischen Kontext.

Für jeden Review-Befund will ich die Stelle im Code sehen, mit Datei und Zeile. Damit kann ich nachprüfen, ob der Befund trägt. Besser noch, es zwingt den Agent, sich an der Realität zu verankern und weniger zu spekulieren.

![Drei Formen der Qualitätssicherung im Vergleich. Regelbasierte Gates, Modellreviews und menschliche Freigabe.](llms-for-software.056.webp)

Hier noch einmal unsere Qualitätsicherung als Matrix:

Wir haben horizontal WER was macht: Das Quality Gate, das LLM und der Mensch.

Wir haben vertikal dann die jeweiligen Eigenschaften und was daraus folgt. 

## Projekte und Kosten

![Die Folie stellt den Verbrauch des Codex-Abos dem lokalen Lauf auf einem MacBook Pro gegenüber.](llms-for-software.058.webp)

Beim lokalen ZooKeeper-Durchlauf lief das Modell auf einem MacBook Pro mit M5 Max und 128 GB RAM. Das Gerät kostete rund 5.500 Euro.
In einem Ausschnitt zeigte Strata etwa 1.400 Tokens pro Sekunde im Prefill und 92, 108 und 114 Tokens pro Sekunde beim Decoding.
Spezifikation, Planung und Implementierung liefen lokal durch. Ich habe trotzdem öfter gewartet, als mir lieb war.

Die Codex-Variante verbrauchte etwa 80 Prozent eines Wochenkontingents meines privaten 20-Dollar-Abos.
Grob die Hälfte des Verbrauchs ging in die User Stories, weniger als ein Fünftel in die Codegenerierung.

Mit fünf Dollar pro Woche gerechnet entspricht das etwa vier Dollar vom Abo. Für einen API-Preis müsste ich denselben Lauf separat abrechnen, er wäre circa 30x teurer.

Meine Arbeitszeit fehlt in beiden Rechnungen. Die habe ich vor allem in die Spezifikation und die Abnahme gesteckt.

![Die drei Projekte des Vortrags. ZooKeeper Service Discovery, SSH Key Injection und gonn.](llms-for-software.059.webp)

Die ZooKeeper-Kata ist klein genug, dass ich sie mehrmals bauen kann.
Bei Server Key Injection ging es um einen Dienst für kurzlebige SSH-Zertifikate.
Und mit `gonn` wollte ich sehen, ob der Ablauf auch für etwas Größeres taugt. Das ist mein Versuch, den Usenet-Server INN in Go als einzelnes Binary neu zu bauen.
Schon der News-Transit hatte Tickets für Annahme, Speicherung, Weiterleitung und Wiederanlauf.
Die erste Umsetzung dauerte ungefähr zwei Abende und verbrauchte etwa zwei Wochenkontingente.

![Schlussfolie. Codegenerierung wird billig. Spezifikation, Architektur und Verifikation bestimmen die Qualität.](llms-for-software.060.webp)

Das Modell spart mir Zeit beim Schreiben.

Wofür der Code da ist, welche Schnittstellen er braucht und wie ich das Ergebnis prüfe, muss ich weiterhin entscheiden.

Je besser ich diese Entscheidungen festhalte, desto leichter kann ich sie in einem neuen Kontext oder mit einem anderen Modell überprüfen.
