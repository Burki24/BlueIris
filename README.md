# BlueIris

[![Symcon](https://img.shields.io/badge/Symcon-PHPModul-red.svg)](https://www.symcon.de/service/dokumentation/entwicklerbereich/sdk-tools/sdk-php/)
[![Symcon-Version](https://img.shields.io/badge/Symcon%20Version-9.0%2B-green.svg)](library.json)
[![Lizenz](https://img.shields.io/badge/License-GPL--3.0-brightgreen.svg)](LICENSE)
[![Check Style](https://github.com/Burki24/BlueIris/actions/workflows/style.yml/badge.svg?branch=dev)](https://github.com/Burki24/BlueIris/actions/workflows/style.yml?query=branch%3Adev)
[![Tests](https://github.com/Burki24/BlueIris/actions/workflows/tests.yml/badge.svg?branch=dev)](https://github.com/Burki24/BlueIris/actions/workflows/tests.yml?query=branch%3Adev)
[![Modulversion](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FBurki24%2FBlueIris%2Frefs%2Fheads%2Fdev%2Flibrary.json&query=%24.version&label=Modulversion&color=blue)](https://github.com/Burki24/BlueIris/blob/dev/library.json)

Die Bibliothek verbindet IP-Symcon mit dem Blue-Iris-Server. Sie erkennt Kameras, zeigt Kamera- und Serverstatus an und ermöglicht Kamerasteuerung und MJPEG-Streams.

Die [Einzelkamera](SymconBlueIrisCam/README.md) bietet einen eigenen Farbdesigner für die HTML-Box der letzten drei Alarme.

Die Änderungen stehen in der [Versionshistorie](CHANGELOG.md).

## Dokumentation

**Inhaltsverzeichnis**

1. [Funktionsumfang](#1-funktionsumfang)  
2. [Voraussetzungen](#2-voraussetzungen)  
3. [Lizenz](#3-lizenz)

## 1. Funktionsumfang

Die Blue-Iris-Ansicht hat getrennte Designer für die Kachel und IPSView.
Bei bestehenden Instanzen bleibt die ursprüngliche Darstellung aktiv.

- __SymconBlueIrisCam__ ([Dokumentation](SymconBlueIrisCam))  
    Liest Informationen aus der BlueIris Kamera Software aus.
	
- __SymconBlueIrisConfigurator__ ([Dokumentation](SymconBlueIrisConfigurator))  
    Ermöglicht es Kamera-Instancen einfach in Symcon zu erstellen
	
- __SymconBlueIrisGateway__ ([Dokumentation](SymconBlueIrisGateway))  
    Dient als Gateway zwischen den Child-Instancen und BlueIris
	
- __SymconBlueIrisSystem__ ([Dokumentation](SymconBlueIrisSystem))  
    Liest Informationen des BlueIris Servers aus.

Die optionale [Blue-Iris-Ansicht](SymconBlueIrisView) bündelt Systemstatus, Kameras, Bedienung und den Sammelstream in einer Symcon-Kachel oder in IPSView.

### Visu Toolkit

Die [Blue-Iris-Ansicht](SymconBlueIrisView/README.md) verwendet alle acht Farbrollen. Für die HTML-Box **Letzte Alarme** wählst du die Quelle im [Designer der jeweiligen Kamera](SymconBlueIrisCam/README.md).

Mit dem [Visu Toolkit von Heiko (pitti)](https://community.symcon.de/t/modul-visu-toolkit-html-kacheln-ohne-flackern/145216) kann eine **Visu Zentrale** die Farben mehrerer Ansichten steuern. Die Farben werden automatisch zugeordnet. Die eigene Gestaltung funktioniert auch ohne Toolkit.

1. Richte im Visu Toolkit eine **Visu Zentrale** ein. Für das vollständige Design brauchst du Visu Toolkit ab Version 1.5 und eine Kachelvisualisierung mit eigenem Design. Wähle diese Visualisierung in der Zentrale aus.
2. Öffne den Designer der gewünschten Ausgabe. Wähle unter **Gestaltungsquelle** die Zentrale und den gewünschten Umfang. Bei mehreren Zentralen helfen Name und Instanz-ID bei der Auswahl.
3. Speichere mit **Übernehmen**. Prüfe danach im Designer, welche Farben die Zentrale liefert.

| Gestaltungsquelle | Wirkung |
| --- | --- |
| **Eigene Gestaltung verwenden** | Das ist die Voreinstellung. Mit dieser Wahl gelten wieder die gespeicherten lokalen Einstellungen. |
| **Farben aus Visu Toolkit übernehmen** | Die Ansicht übernimmt die passenden Palettenfarben und Farbrollen. |
| **Vollständiges Design aus Visu Toolkit übernehmen** | Zusätzlich gelten die passenden Designwerte der Kachelvisualisierung, etwa für Hintergrund, Text und Akzent. |

**Farbrollen** beschreiben, wofür eine Farbe steht. Das Toolkit unterscheidet Information (`info`), Erfolg (`ok`), Warnung (`warning`), Fehler (`error`), Ereignis (`event`), Aufgabe (`task`), Neutral (`neutral`) und Alle (`all`). Jede Ansicht nutzt die für sie passenden Rollen.

In der Alarmliste färbt **Ereignis** die Zeitstempel. UI3-Links nutzen dort den Design-Akzent oder ersatzweise Violett. Die Kamerabilder bleiben unverändert.

Beim vollständigen Design hat die **Design-Akzentfarbe** für Auswahl und Fokus Vorrang. Fehlt sie, gilt die bisherige Farbzuordnung.

**Textkontrast der Auswahl automatisch korrigieren (Design-Akzentfarbe)** ist standardmäßig aus. Schalte die Option ein, wenn der Auswahltext auf der übernommenen Akzentfarbe schwer lesbar ist. Bei einem Kontrast unter 4,5:1 wechselt die Schrift zu Schwarz oder Weiß. Die gespeicherten Farben bleiben erhalten.

**Wenn die Auswahl oder Farben fehlen**

- Ohne kompatible Zentrale und ohne gespeicherte Zuordnung bleibt die Auswahl ausgeblendet.
- Beim vollständigen Design bedeutet **16/16**, dass die Zentrale alle 16 Designparameter liefert. Welche davon die Ansicht verwendet, hängt vom Modul ab.
- Fehlt das eigene Design, bleiben die verfügbaren Toolkit-Farben aktiv. Für fehlende Werte und bei Ausfall der Zentrale gelten die bisherigen Einstellungen.

Kachel und IPSView haben jeweils eine eigene **Gestaltungsquelle**. In IPSView gilt die Übernahme nur für den eigenen Stil. Vorlagen und Medien behalten ihre Gestaltung. Bestehende Verknüpfungen für Statusfarben behalten ihre bisherige Wirkung.

## 2. Voraussetzungen

- IP-Symcon ab Version 9.0

## 3. Lizenz

  IPS-Modul:  
  [GNU GENERAL PUBLIC LICENSE](http://www.gnu.org/licenses/)  
 
