---
author: isotopp
date: "2010-08-22T08:46:23Z"
feature-img: assets/img/background/rijksmuseum.jpg
tags:
  - computer
  - lang_de
title: Warum ich Urlaub brauche
aliases:
  - /2010/08/22/warum-ich-urlaub-brauche.html
---

Meine Firma verwendet SAP. Zum Glück habe ich damit nicht viel zu tun, außer
um meine Beurteilungen abzusegnen und Urlaub zu beantragen. Das heißt, ich
verwende SAP maximal 3 mal im Jahr. Bis vor kurzem hatte unser SAP keine
LDAP-Anbindung. Ich hatte also ein SAP-Login, das von meinem Firmen-Login
verschieden war und auch ein anderes Passwort hatte. Da ich nur so ca. 3 Mal
im Jahr ins SAP muss, ist das Passwort unweigerlich abgelaufen, wenn ich mich
in das SAP einloggen will.

Jeder Urlaubsantrag begann also mit einem Call an den SAP Helpdesk mit der
Bitte, das Passwort zurücksetzen zu lassen.

An das SAP komme ich als Heimarbeiter nur per VPN. Das VPN, ein unsagbares
Juniper-Applet, funktioniert nur in Windows. Das SAP auch, denn es
funktioniert zum Glück nur mit einer veralteten Version von Internet
Explorer. Ich muss also eine VMware starten. Für alle anderen Dienste, die
mit meinem Job zu tun habe, komme ich um das Applet herum, nur zum Urlaub
beantragen muss ich in die VMware.

Ich starte also VMware, um Urlaub zu beantragen. VMware will sich
aktualisieren, denn es liegt eine neue Version vor. Ich seufze, und klicke
Okay. VMware aktualisiert sich. Das Windows kommt hoch. Der VMware Client im
Windows teilt mit, dass der Host neuer ist als der Guestclient, und ob er
sich denn bitte aktualisieren dürfe.

Während mein Mauszeiger noch über dem Icon schwebt, meldet sich das
Antivirenprogramm und merkt an, dass es veraltet ist. Also, nicht die
Virensignaturen sind veraltet, sondern das Programm selber. Es will sein
Update runterladen und seine Lizenz verlängern. Ich sage dem
Antivirenprogramm, dass es das wohl dürfe, und wende mich dem VMware Guest
Client zu.

Flash meldet sich. Es ist veraltet und enthielte Sicherheitslücken. Ob es
sich wohl updaten dürfe. Aber ja. Flash lädt ein Update runter.

Java klingelt. Es ist veraltet und enthalte Sicherheitslücken. Ob es sich
wohl updaten dürfe. Aber ja. Java lädt ein Update runter. Java will die
Yahoo! Toolbar installieren. WTF? Nein, ich will keine beknackte Toolbar.
Ich will auch kein Java, muss aber.

Das Flash Update scheitert.

Adobe Reader meldet sich. Er ist veraltet und enthielte Sicherheitslücken.
Ob er sich wohl updaten dürfe. Aber ja. Adobe Reader lädt ein Update runter.

Windows meldet sich. Es sei veraltet und enthielte Sicherheitslücken. Ob es
sich wohl updaten dürfe. Aber ja. Ich muss neu starten, damit die Updates
sich beenden dürfen.

Windows startet neu. Das unterbricht das laufende Adobe Reader update. Sehr
schön.

Das gute an VMware ist, dass ich der Windows-Instanz sehr wenig Speicher
zugeteilt habe, und der Mac, der das hosted, genug Speicher hat. Windows
startet also aus dem Mac File System Buffer Cache neu. Das heißt mehr oder
weniger, dass es nur kurz flackert. Immerhin.

Windows loggt mich ein. Ich kann den VMware Guest Client endlich
aktualisieren. Denke ich. Aber nein! Das unterbrochene Adobe Reader Update
hat nur auf diesen Moment gelauert! Während sich mein Mauszeiger dem VMware
Guest Client Icon nähert, schlägt der Reader zu: Your Update is ready. Do
you want to install?

Ich seufze. Und klicke Ja. Adobe wahrt das Markenimage - auch dieses Update
scheitert, genau wie das Flash Update. In der Phase 'Optimizing
Performance'.

Na klar. Ich kann mir denken, dass Adobe damit Probleme hat.

Es gelingt mir, das Update des VMware Guest Client abzuschließen.

Ich starte den Internet Explorer, um mich in das VPN einzuwählen und habe
das megasichere RSA Schraddeltoken zur Hand. Aber das VPN zickt - denn, man
ahnt es nicht, das VPN Zertifikat ist geupdated worden. Und der feine
Juniper Client macht beim Update ein Häufchen und will erst den Hintern
abgewischt haben, bevor er mich in das supersichere Firmennetz lässt.

Ich wähle das SAP Portal durch das VPN an, um endlich Urlaub zu beantragen.

Es ist down.

Für ein Update.

[Pigor: Nieder mit IT](http://www.youtube.com/watch?v=BKfTlJ06Eu0)
