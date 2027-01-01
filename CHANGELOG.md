# Unveröffentlicht

Für das Update von `2.0.2.0` auf die Blue-Iris-Version 3 ist mindestens Symcon 9.0 erforderlich. Ein bestehendes HTTP-Gateway kann beim Modulupdate auf HTTP bleiben.

**Achtung bei der Umstellung auf HTTPS:** **Stream-Adresse aktualisieren** verwendet die vorhandenen Medien-IDs. Wenn IPSView bisher auf das Medium `Stream` verweist, wähle dort für die betroffenen Einzelkameras und Sammelansichten einmalig `MJPEG` aus. Die Symcon-Kachel verwendet für RTSPS weiterhin `Stream`. [Medienmigration](SymconBlueIrisCam/README.md#4-hinweise-zur-verwendung)

## Neu

- Bei vollständiger Designübernahme aus dem Visu Toolkit hat die Akzentfarbe
  für Auswahl und Fokus Vorrang. Die automatische Textkorrektur für die Auswahl
  lässt sich je Ausgabe einschalten und ist zunächst deaktiviert.

- Einzelkameras lassen sich in der Symcon-Kachel und in IPSView als Großansicht öffnen. Im Popup kannst du das Livebild zoomen und den vergrößerten Ausschnitt verschieben.
- **Alle Kameras** lässt sich in der Symcon-Kachel und in IPSView als Großansicht öffnen. Das Popup verwendet den laufenden Sammelstream.
- Kachel und IPSView können getrennt alle acht Statusfarben und die Auswahlfarbe aus dem Visu Toolkit übernehmen. Für die HTML-Box der letzten Alarme wählst du die Farbquelle je Kamera. Bestehende Verknüpfungen behalten ihr bisheriges Verhalten.

- Jede Kamera kann die HTML-Box der letzten Alarme separat einfärben. Ohne eigene Farben bleibt die Darstellung unverändert.
- Die Blue-Iris-Ansicht bietet getrennte Designer für die Kachel und IPSView. Der IPSView-Stil lässt sich bei Bedarf einschalten.

- Der digitale Zoom im Einzelbild lässt sich in der Symcon-Kachel und in IPSView auch mit dem Mausrad oder einer Zwei-Finger-Geste bedienen.
- In der Symcon-Kachel und in IPSView hat jede Einzelkamera die Unterpunkte **Livebild** und **Aufnahmen**. Die letzten Alarmclips stehen unter **Aufnahmen**. Beim Öffnen endet der Live-Stream.
- Der vergrößerte Livebild-Ausschnitt lässt sich in der Symcon-Kachel und in IPSView mit der Maus oder per Touch verschieben.
- Das Livebild einer Einzelkamera lässt sich in der Symcon-Kachel und in IPSView direkt im Bild digital vergrößern, verkleinern und zurücksetzen.
- PTZ-Kameras lassen sich direkt unter dem Einzelbild in der Symcon-Kachel und in IPSView bewegen und zoomen. Dort sind auch gespeicherte Positionen aufrufbar.
- Die optionale Blue-Iris-Ansicht zeigt den Sammelstream **Alle Kameras** in der Übersicht und den Systemstatus im Reiter **Informationen**. Die Kameraauswahl öffnet das jeweilige Einzelbild. Unter **Einstellungen** lassen sich bei Freigabe Profile wählen oder halten, der Zeitplan fortsetzen und einzelne Kameras aktivieren oder deaktivieren.
- Die Bibliothek wird im GitHub-Repository [Burki24/BlueIris](https://github.com/Burki24/BlueIris) weitergeführt. Als Autoren sind Swen Babenschneider und Burkhard Kneiseler aufgeführt.
- Gateway und MJPEG-Stream unterstützen HTTPS mit Zertifikatsprüfung. Ein öffentliches PEM-Zertifikat für die HTTPS-API und die MJPEG-Prüfung lässt sich im Gateway-Formular importieren und mit **Übernehmen** speichern.
- Einzelkameras und Sammelansichten haben bei HTTPS getrennte Medien für RTSPS in der Symcon-Kachel und HTTPS-MJPEG in IPSView.
- Die Systeminstanz zeigt die letzte erfolgreiche Blue-Iris-Verbindung, Kameras ohne Signal, die Anzahl der Warnungen und den Speicherstatus einschließlich Überbelegung an.
- Einzelkameras können ihre drei letzten Alarme mit Vorschaubild, KI-Ergebnis und Link zur Aufnahme in UI3 anzeigen.
- Die Systeminstanz übernimmt Blue-Iris-Profilnamen und bietet optional bestätigte Aktionen für temporären Profilwechsel, Halten und Fortsetzen des Zeitplans.
- Einzelkameras können in Symcon für 15 Minuten pausiert werden. Die optionale Kamerasteuerung kann außerdem manuelle Aufnahmen starten und stoppen und zeigt ihren bestätigten Zustand an.
- **Standbild abrufen** speichert für jede Einzelkamera ein aktuelles JPEG als eigenes Symcon-Bildmedium. Weitere Abrufe behalten die Medien-ID bei.
- Einzelkameras können neue Blue-Iris-Alarme per authentifiziertem WebHook als Symcon-Ereignisquelle mit Zeitpunkt, Kamera, Auslöser und KI-Ergebnis an Automationen weitergeben.
- Einzelkameras können neue Blue-Iris-Alarme optional über eine freigegebene Quelle an OpenHomeAlarm in derselben Symcon-Installation weiterleiten.

## Fixes

- Die optionale Kontrastkorrektur berücksichtigt UI3-Links in **Letzte Alarme**
  jetzt auch vor dem Anklicken. Unter **Aufnahmen** übernehmen Kachel und
  IPSView die Linkfarben der Kamera, sofern die jeweilige Ansicht keine
  eigene Design-Akzentfarbe verwendet.

- Die Symcon-Kachel nutzt die verfügbare Breite und passt das Livebild an die Kachelhöhe an. Die Kameraauswahl wechselt bei geringer Breite nach oben.
- Das Livebild nutzt in der Großansicht mehr Höhe. Die Kachel nimmt dafür die Kopfzeile aus dem Popup und lässt sich mit **Esc** oder am Rand schließen. IPSView bietet weiterhin **Schließen** an.
- Der Mausrad-Zoom im Einzelbild ändert die Vergrößerung pro Impuls um höchstens etwa fünf Prozent.
- Ein Klick auf Richtung, Zoom oder ein Preset sendet die gewählte PTZ-Aktion an Blue Iris.
- Die Blue-Iris-Ansicht nutzt in IPSView die verfügbare Breite und Höhe ihrer HTML-Box. Das Livebild berücksichtigt den Platz für Überschrift und Bedienelemente. In schmalen Boxen rückt die Kameraauswahl nach oben. Bei sehr wenig Höhe bleiben die Bedienelemente durch Scrollen erreichbar.
- HTTP- und HTTPS-Anfragen des Moduls senden einen User-Agent, damit Blue Iris die Verbindung nicht wegen eines fehlenden Headers sperrt.
- Die **Blue Iris Ansicht** erscheint einmal in der Instanzauswahl. Im Bereich **IPSView** lässt sich ihre HTML-Ausgabe für IPSView aktivieren.
- Beim Wechsel zwischen Einzelkamera und Sammelstream wartet die Blue-Iris-Ansicht nach dem Schließen des Livebilds kurz auf die Freigabe der bisherigen Verbindung durch den Symcon-Medienproxy.
- Kameravariablen behalten ihre eingestellte Sichtbarkeit auch beim erneuten Übernehmen der Konfiguration.
- Neue Gateways warten auf die Serveradresse und den Benutzernamen. Die Verbindung wird nach erfolgreicher Blue-Iris-Anmeldung als hergestellt angezeigt.
- Fehlermeldungen beim Aktualisieren der Stream-Adresse und beim Abrufen eines Standbilds folgen der Sprache der Symcon-Konsole.
- Der Alarm-WebHook übergibt die empfangenen Alarmdaten korrekt an das Gateway und liefert den HTTP-Status zurück. Bestehende Zuordnungen zum erzeugten WebHook-Skript bleiben erhalten.
- Behebt veraltete PHP-Aufrufe und Parametersignaturen bei Verwendung von PHP 8.5.
- Gateway und System halten beim Start das eingestellte Abfrageintervall ein. Das Gateway beendet hängende HTTP-Anfragen und erneuert abgelaufene Sitzungen.
- Der Konfigurator ordnet Kameras und Systeminstanzen ihrem jeweiligen Blue-Iris-Gateway zu. Bereits eingerichtete Kameras bleiben auch ohne aktuelle Erkennung sichtbar.
- Kamerastatus wird nur an die Instanz mit dem passenden Kurznamen weitergegeben. Sonderzeichen in neu angelegten Stream-URLs werden korrekt kodiert.
- Kamera- und Systembefehle geben die dokumentierten PTZ- und Systemoptionen korrekt an Blue Iris weiter.
- **Stream-Medien Datei erstellen** ergänzt bei einem HTTPS-Gateway das fehlende MJPEG-Medium, wenn bereits ein RTSP- oder RTSPS-Medium existiert. Dessen Adresse und Medien-ID bleiben erhalten.
