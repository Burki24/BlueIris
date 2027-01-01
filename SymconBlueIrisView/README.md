# Blue-Iris-Ansicht

Die optionale Ansicht zeigt Zustand und Kameras eines Blue-Iris-Servers. Sie kann als eigene Symcon-Kachel oder als WebContent in einer IPSView-HTML-Box platziert werden.

## Einrichten

1. Erstelle eine Instanz **Blue Iris Ansicht** und wähle unter **Blue-Iris-System** die Systeminstanz für das gewünschte Gateway.
2. Platziere die Ansichtsinstanz als Kachel. Für IPSView öffne in derselben Instanz den Bereich **IPSView-Designer → Ausgabe und Verbindung**, aktiviere die HTML-Ausgabe und wähle im IPSView-Designer die WebContent-Variable **Blue-Iris-Ansicht** als Quelle für eine HTML-Box.
3. Lege für die gewünschten Kamera-Instanzen über die Kamerakonfiguration die Stream-Medien an. Für **Alle Kameras** braucht die Kameragruppe mit Blue-Iris-Kurznamen `Index` ebenfalls ein Stream-Medium. Ihre Bezeichnung im Symcon-Objektbaum spielt keine Rolle.
4. Aktiviere bei Bedarf **Kamera- und Profilsteuerung in dieser Ansicht erlauben**. Die zusätzlichen Kamerafunktionen und die Profilsteuerung müssen auch in den jeweiligen Instanzen freigegeben sein. Die Befehle verwenden das Konto des gewählten Gateways.

## Farben und Schrift

Die Gestaltungsquelle aus dem Visu Toolkit lässt sich für Kachel und IPSView getrennt wählen.

Wähle unter **Gestaltungsquelle** die eigenen Einstellungen, nur die Farben
oder **Vollständiges Design aus Visu Toolkit übernehmen**. Dafür benötigt
die Visu Zentrale ab Toolkit 1.5 eine Kachelvisualisierung mit eigenem Design.
Die Akzentfarbe hat bei Auswahl und Fokus Vorrang. Fehlt sie, bleibt die
bisherige Farbzuordnung erhalten.

**Textkontrast der Auswahl automatisch korrigieren** ist standardmäßig aus.
Bei übernommener Akzentfarbe und weniger als 4,5:1 Kontrast verwendet die
Auswahl Schwarz oder Weiß. Gespeicherte Farben bleiben erhalten.
Du kannst die Korrektur für Kachel und IPSView getrennt aktivieren.

Unter **Aufnahmen** übernimmt die Ansicht die Linkfarben der jeweiligen Kamera.
Hat die Kamera keine eigene Linkfarbe, gilt der Violett-Ton der gewählten
Palette oder die normale Textfarbe. Ein vollständiges Design mit Akzentfarbe
in der Ansicht hat Vorrang. Dann prüft die optionale Kontrastkorrektur auch
die UI3-Links auf dem Hintergrund der jeweiligen Ausgabe. Beim Fokussieren
oder Drücken eines Links wird die Akzentfarbe zum Hintergrund. Die Ansicht
prüft die Schriftfarbe dafür gesondert.

| Farbe | Verwendung |
| --- | --- |
| Information (`info`) | Informationen, Profil und Streamstart |
| Erfolg (`ok`) | Verbindung, erreichbare Kameras und bestätigte Befehle |
| Warnung (`warning`) | Warnungen, Signalverlust und pausierte Kameras |
| Fehler (`error`) | Fehler und fehlende Verbindungen |
| Ereignis (`event`) | Aufnahmen und Alarme |
| Aufgabe (`task`) | Laufende Befehle |
| Neutral (`neutral`) | Deaktivierte Kameras und leere Alarmlisten |
| Alle (`all`) | Kameraübersicht |
| Violett (`violet`) | Aktive Ansicht und ausgewählte Kamera |

Die Automatik hat für die aufgeführten Farben Vorrang. Deine eigenen Werte bleiben gespeichert. Bei **Aus**, einer fehlenden Farbe oder einer nicht erreichbaren Zentrale gilt wieder die jeweilige lokale Darstellung. Livebilder, Vorschaubilder und Aufnahmen behalten ihre Farben.

**Bisherige Einstellung (nur Statusfarben)** erhält die alte Verknüpfung für die Fehlerfarbe. Dabei haben eigene Anpassungen Vorrang. Für IPSView setzt diese alte Verknüpfung wie bisher den aktivierten eigenen Stil voraus.

Im **Kachel-Designer** kannst du Text, Hintergrund, Auswahl und Fehler
gestalten. Unveränderte Farben folgen weiterhin der Symcon-Kachel.

Für IPSView bleibt die bisherige Darstellung der Standard. Aktiviere unter
**IPSView-Designer → Ausgabe und Verbindung** die Option **Eingestellten
IPSView-Stil für die Kameraansicht verwenden**. Unter **Stil, Farben und
Schrift** wählst du den gewünschten Stil aus. Bei der Quelle **Benutzerdefinierter Stil** kannst du die
automatische Farbübernahme auch ohne diese Option in der ursprünglichen
Kameraansicht nutzen. Vorlagen bleiben unverändert.

Die **Farbzuordnung** zeigt die Wirkung auf Navigation und Meldungen.
Livebilder und Aufnahmen behalten ihre Farben. Steuerungsrechte werden
weiterhin separat festgelegt.

## Bedienung

- **Übersicht** zeigt **Alle Kameras** als Sammelstream der Blue-Iris-Gruppe `Index`, sofern das Stream-Medium eingerichtet ist. Das Livebild nutzt die verfügbare Breite und Höhe der Symcon-Kachel oder IPSView-HTML-Box und behält sein Seitenverhältnis. Bei wenig Höhe bleiben die Bedienelemente durch Scrollen erreichbar.
- **Großansicht öffnen** zeigt das laufende Livebild einer Einzelkamera oder den Sammelstream innerhalb der Kachel oder der IPSView-HTML-Box. In der Kachel schließt du die Großansicht mit **Esc** oder durch einen Klick oder Tipp auf den Rand außerhalb des Bildes. In IPSView steht zusätzlich **Schließen** zur Verfügung. Das Livebild läuft dabei weiter. Bei Einzelkameras sind Bildzoom und Verschieben auch in der Großansicht verfügbar.
- **Informationen** zeigt Verbindung, letzte erfolgreiche Verbindung, Profil, Kameras ohne Signal, Warnungen und Speicherstatus.
- Wähle eine Kamera in der Liste oder bei schmaler Ausgabe über die Kameraauswahl. Unter der gewählten Kamera findest du **Livebild** und **Aufnahmen**. Im **Livebild** siehst du den Status und kannst je nach Freigabe ein Standbild abrufen, die Kamera für 15 Minuten pausieren oder eine manuelle Aufnahme steuern.
- **Aufnahmen** zeigt die letzten Alarme der gewählten Kamera mit den verfügbaren Vorschaubildern, KI-Ergebnissen und Clip-Links. Aktiviere dafür **Letzte Alarme anzeigen** in der Kamerainstanz.
- Mit **+**, **−** und **Zurücksetzen** änderst du den angezeigten Ausschnitt des laufenden Einzelbilds. Der Bildzoom funktioniert auch bei Kameras ohne PTZ und startet nach einem Streamwechsel wieder bei 100 Prozent.
- Drehe das Mausrad über dem Einzelbild oder ziehe dort zwei Finger auseinander beziehungsweise zusammen. Ein Mausradimpuls ändert den Zoom um höchstens etwa fünf Prozent. Der Zoom folgt dem Mauszeiger oder der Mitte zwischen den Fingern. Außerhalb des Einzelbilds kannst du wie gewohnt scrollen.
- Ziehe das vergrößerte Bild mit der Maus oder einem Finger, um abgeschnittene Bereiche zu sehen. **Zurücksetzen** zeigt wieder das vollständige Bild.
- **Kamerabewegung** unter dem Einzelbild bietet Richtung, Zoom und gespeicherte Positionen 1 bis 20. Aktiviere dafür PTZ und die Kamerasteuerung in der Kamerainstanz sowie die Steuerung in der Ansicht. Ein Klick löst einen kurzen Bewegungsschritt aus. Die Positionen werden in Blue Iris eingerichtet und über **Position anfahren** aufgerufen.
- Unter **Einstellungen** kannst du ein Blue-Iris-Profil temporär wählen, halten oder den Zeitplan fortsetzen. Wähle für Änderungen an einer Kamera das Ziel aus und verwende **Übernehmen**. Blue Iris muss die Aktivierung oder Deaktivierung bestätigen. Die Steuerung erfordert die jeweilige Freigabe und ein berechtigtes Blue-Iris-Konto.
- Beim Wechsel entfernt die Ansicht das bisherige Livebild sofort und gibt dem Symcon-Medienproxy vier Sekunden Zeit, die Verbindung zu schließen. Beim Öffnen von **Aufnahmen**, **Informationen** oder **Einstellungen** endet das Livebild.
- Das eingebettete Livebild verwendet das vorhandene MJPEG-Medium über den Symcon-Medienproxy. Die Kachel bietet für ein vorhandenes RTSP/RTSPS-Medium zusätzlich **Nativen Stream öffnen** an. Beim Öffnen endet das eingebettete Livebild.

Die Ansicht verwendet vorhandene Instanzen und Medien. Eine Änderung der Blue-Iris-Verbindung oder der Zuordnung bestehender Medien ist für die Einrichtung der Ansicht nicht erforderlich.
