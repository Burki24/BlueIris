# Blue-Iris-Ansicht

Die optionale Ansicht zeigt Zustand und Kameras eines Blue-Iris-Servers. Sie kann als eigene Symcon-Kachel oder als WebContent in einer IPSView-HTML-Box platziert werden.

## Einrichten

1. Erstelle eine Instanz **Blue Iris Ansicht** und wähle unter **Blue-Iris-System** die Systeminstanz für das gewünschte Gateway.
2. Platziere die Ansichtsinstanz als Kachel. Für IPSView öffne in derselben Instanz den Bereich **IPSView-Designer → Ausgabe und Verbindung**, aktiviere die HTML-Ausgabe und wähle im IPSView-Designer die WebContent-Variable **Blue-Iris-Ansicht** als Quelle für eine HTML-Box.
3. Lege für die gewünschten Kamera-Instanzen über die Kamerakonfiguration die Stream-Medien an. Für **Alle Kameras** braucht die Kameragruppe mit Blue-Iris-Kurznamen `Index` ebenfalls ein Stream-Medium. Ihre Bezeichnung im Symcon-Objektbaum spielt keine Rolle.
4. Aktiviere bei Bedarf **Kamera- und Profilsteuerung in dieser Ansicht erlauben**. Die zusätzlichen Kamerafunktionen und die Profilsteuerung müssen auch in den jeweiligen Instanzen freigegeben sein. Die Befehle verwenden das Konto des gewählten Gateways.

## Farben und Schrift

**Optionale Statusfarben aus dem Visu Toolkit.** Mit einer kompatiblen Visu Zentrale erscheint die Auswahl **Statusfarben aus Visu Zentrale** für die Kachel und getrennt für IPSView. In IPSView gilt sie nur für den eigenen Stil. Wähle eine Zentrale und speichere die Einstellungen. Die Farbkarte zeigt die Herkunft der Farben für Fehlermeldungen. Die Verknüpfungen mit Kameras und Streams bleiben erhalten. Eigene Farbabweichungen haben Vorrang. Bei Ausfall oder nach dem Leeren der Auswahl gelten wieder die bisherigen Farben.

Im **Kachel-Designer** kannst du Text, Hintergrund, Auswahl und Fehler
gestalten. Unveränderte Farben folgen weiterhin der Symcon-Kachel.

Für IPSView bleibt die bisherige Darstellung der Standard. Aktiviere unter
**IPSView-Designer → Ausgabe und Verbindung** die Option **Eingestellten
IPSView-Stil für die Kameraansicht verwenden**. Unter **Stil, Farben und
Schrift** wählst du den gewünschten Stil aus. Das Abschalten der Option
stellt die ursprüngliche Darstellung wieder her und erhält deine Stilwerte.

Die **Farbzuordnung** zeigt die Wirkung auf Navigation und Meldungen.
Livebilder und Aufnahmen behalten ihre Farben. Steuerungsrechte werden
weiterhin separat festgelegt.

## Bedienung

- **Übersicht** zeigt **Alle Kameras** als Sammelstream der Blue-Iris-Gruppe `Index`, sofern das Stream-Medium eingerichtet ist. In IPSView passt sich das Livebild unter Beibehaltung seines Seitenverhältnisses an den Platz in der HTML-Box an.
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
