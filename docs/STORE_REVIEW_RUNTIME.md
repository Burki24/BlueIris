# H3 – Laufzeitnachweis für das Store-Review

| Prüfgegenstand | Stand |
| --- | --- |
| Symcon 9.1 | **Bestanden** am 29.11.2026 auf der Windows-Testinstallation |
| Symcon 9.0 | **Bestanden** laut Anwenderbestätigung nach lokalem Test |
| Ausgangsversion | Originalpaket des Stable-Releases `6974` für Bundle `blueiris`, Version `2.0.2.0`, Build `6` |
| Zielversion des Upgrade-Tests | `dev` bei `fff7c6d8b34813d6bcaedba3d84541590d44a4bd`, Version `3.0.0.0`, Build `7` |
| Scrollen der Alarmübersicht | **Bestanden** am 07.12.2026 in der nativen Symcon-Kachel im Browser auf der Windows-Testinstallation mit Symcon 9.1 |

## Prüfergebnis unter Symcon 9.0

Der Anwender hat BlueIris lokal unter Symcon 9.0 geprüft und den Test als bestanden bestätigt. Die folgende Tabelle hält die separat dokumentierten Prüfschritte unter Symcon 9.1 fest.

## Prüfergebnisse unter Symcon 9.1

| Prüfung | Nachweis |
| --- | --- |
| Neuanlage | Gateway, Kamera, Konfigurator und Systeminstanz ließen sich ohne Zugangsdaten anlegen. Alle vier Konfigurationsformulare waren verfügbar. Das Gateway meldete die ausstehende Einrichtung mit Status `104`. |
| Zwei Gateways | Zwei lokale Testdienste meldeten denselben Kamera-Kurznamen `Front.1` und unterschiedliche aktive Profile. Jede Systeminstanz zeigte das Profil ihres Gateways. Jeder Konfigurator listete nur die Kamera und Systeminstanz seines Gateways. |
| Upgrade und Medien-IDs | Die Store-Version legte für die Testkamera ein HTTP-MJPEG-Medium mit dem Ident `Stream` an. Nach dem lokalen Laden von `dev` blieb dessen ID erhalten. **Stream-Adresse aktualisieren** stellte `Stream` unter derselben ID auf RTSPS um und ergänzte `MJPEG` über HTTPS. Beim zweiten Aktualisieren blieben beide IDs stabil. [Dokumentierte Medienmigration](../SymconBlueIrisCam/README.md#4-hinweise-zur-verwendung) |
| Streamtransport | RTSPS lieferte über TLS bei `DESCRIBE` Status `200` und eine Videobeschreibung im SDP. HTTPS-MJPEG lieferte Status `200` und JPEG-Bilddaten. Beide migrierten Medienadressen stimmten exakt mit den Adressen von „+All cameras“ auf der Testinstallation überein. |
| Live-Wiedergabe | Der Anwender bestätigte ein laufendes Bild für „+All cameras“ in der nativen Symcon-Kachel und in der nativen IPSView-App mit dem vorhandenen Profil **Testing**. |

## Scrollprüfung der Alarmübersicht unter Symcon 9.1

Die Kameraübersicht **Letzte Alarme** zeigte drei Einträge mit Vorschaubildern in der nativen Symcon-Kachel. Das Kameramodul auf der Testinstallation entsprach dem Beta-Commit `120ec79bd25b696778f93adbb4ddc62ba5d42185`.

Browser-Scrollaktionen über der Kachel bewegten den Inhalt des eingebetteten HTML-Dokuments. In der Standardansicht änderte sich `scrollTop` von 0 bis 369 px und zurück auf 0 px. Ein weiterer Scrollschritt nach unten hielt die untere Grenze. Der dritte Eintrag war vollständig erreichbar und die umgebende Seite behielt ihre Position. Bei 640 px Browserbreite wiederholte sich das Ergebnis mit einer unteren Grenze von 390 px.

Die Scrollprüfung deckt die Symcon-Kachel im Browser ab. Für die Alarmübersicht in der nativen IPSView-App liegt damit kein Scrollnachweis vor. Die separate Bestätigung der IPSView-Livebilder steht in der Tabelle zum Upgrade-Test.

## Rückkehr zum Ausgangszustand beim Upgrade-Test

Beim vorübergehenden Laden des Store-Pakets wurden Einstellungen zweier vorhandener Testinstanzen zurückgesetzt. Nach dem erneuten Laden von `dev` wurden diese Werte wiederhergestellt. Die Prüfsummen aller fünf vorhandenen BlueIris-Instanzkonfigurationen stimmten wieder mit dem Ausgangszustand überein. Die temporären Testobjekte und lokalen Testdienste wurden entfernt. Die Arbeiten fanden auf dem Testsystem statt. Das Produktivsystem und der Store-Eintrag blieben unverändert.

## Blue-Iris-Ansicht im nächsten Beta-Update

Für den Funktionsstand `d0443a8` wurden im Browser mit synthetischen Testdaten vier Boxgrößen, der Reiterwechsel und das Beenden des Livebilds beim Wechsel zu **Informationen** geprüft. In schmalen Boxen ließ sich der überlaufende Inhalt in beide Richtungen mit dem Mausrad scrollen. Am 28.12.2026 bestätigte der Anwender in der nativen IPSView-App, dass **Alle Kameras** vollständig in die HTML-Box passt und der Stoppknopf sowie der Reiter **Informationen** sichtbar sind.
