# Blue-Iris-Ansicht

Die optionale Ansicht zeigt Zustand und Kameras eines Blue-Iris-Servers. Sie kann als eigene Symcon-Kachel oder als WebContent in einer IPSView-HTML-Box platziert werden.

## Einrichten

1. Erstelle eine Instanz **Blue Iris Ansicht** und wähle unter **Blue-Iris-System** die Systeminstanz für das gewünschte Gateway.
2. Platziere die Ansichtsinstanz als Kachel. Für IPSView aktiviere zusätzlich die optionale IPSView-Ausgabe und wähle im Designer die WebContent-Variable **Blue-Iris-Ansicht** als Quelle für eine HTML-Box.
3. Lege für die gewünschten Kamera-Instanzen über die Kamerakonfiguration die Stream-Medien an. Für **Alle Kameras** braucht die Kameragruppe mit Blue-Iris-Kurznamen `Index` ebenfalls ein Stream-Medium. Ihre Bezeichnung im Symcon-Objektbaum spielt keine Rolle.
4. Aktiviere bei Bedarf **Kamera- und Profilsteuerung in dieser Ansicht erlauben**. Die zusätzlichen Kamerafunktionen und die Profilsteuerung müssen auch in den jeweiligen Instanzen freigegeben sein. Die Befehle verwenden das Konto des gewählten Gateways.

## Bedienung

- **Übersicht** zeigt Verbindung, Profil, Kameras ohne Signal, Warnungen und Speicherstatus. Die Übersicht startet kein Livebild.
- Wähle eine Kamera, um ihr Livebild, ihren Status und die letzten Alarme zu öffnen. Die Alarmübersicht übernimmt die optionale Ausgabe **Letzte Alarme** der Kamera. Für die Bedienelemente stehen, je nach Freigabe, Standbild, 15-Minuten-Pause und manuelle Aufnahme zur Verfügung.
- **Alle Kameras** verwendet den Sammelstream der Blue-Iris-Gruppe `Index`. Beim Wechsel entfernt die Ansicht das bisherige Livebild sofort und gibt dem Symcon-Medienproxy vier Sekunden Zeit, die Verbindung zu schließen, bevor sie das nächste Livebild öffnet.
- Das eingebettete Livebild verwendet das vorhandene MJPEG-Medium über den Symcon-Medienproxy. Die Kachel bietet für ein vorhandenes RTSP/RTSPS-Medium zusätzlich **Nativen Stream öffnen** an. Beim Öffnen endet das eingebettete Livebild.

Die Ansicht verwendet vorhandene Instanzen und Medien. Eine Änderung der Blue-Iris-Verbindung oder der Zuordnung bestehender Medien ist für die Einrichtung der Ansicht nicht erforderlich.
