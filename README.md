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

Kachel und IPSView können getrennt alle acht Statusfarben und die Auswahlfarbe aus dem Visu Toolkit übernehmen. Für die HTML-Box der letzten Alarme wählst du die Farbquelle je Kamera. Bestehende Verknüpfungen behalten ihr bisheriges Verhalten.

## 2. Voraussetzungen

- IP-Symcon ab Version 9.0

## 3. Lizenz

  IPS-Modul:  
  [GNU GENERAL PUBLIC LICENSE](http://www.gnu.org/licenses/)  
 
