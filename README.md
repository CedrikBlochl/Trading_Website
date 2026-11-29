# trading-webseite

Responsives Krypto-Dashboard für Bitcoin, Ethereum und Solana mit HTML, CSS und JavaScript. Ohne Framework und ohne Build-Schritt.

## In Visual Studio Code starten

1. Diesen Ordner in VS Code öffnen.
2. `index.html` im Browser öffnen oder mit der VS-Code-Erweiterung **Live Server** starten.
3. HTML in `index.html`, Design in `style.css` und Funktionen in `script.js` bearbeiten.

## Funktionen

- Lokale SVG-Logos für jeden Coin, übernommen aus dem ursprünglichen Projekt.
- Coin-Auswahl, Kurscharts für 24 Stunden / 7 Tage / 30 Tage, Mini-Charts und Marktübersicht.
- EUR/USD-Anzeige, Krypto-Rechner, Suche, Sortierung und lokal gespeicherte Merkliste.
- Bedienung per Tastatur und Layout für Smartphone, Tablet und Desktop.
- Standardmäßig klar gekennzeichnete Beispieldaten, damit die Vorschau auch offline funktioniert. Die Beispieldaten und Charts sind frei gewählt und stellen keine aktuellen oder historischen Marktkurse dar. Der USD-Demomodus verwendet einen festen Faktor von 1,08.
- **Kurse laden** ruft aktuelle Daten von CoinGecko ab. Nach erfolgreichem Abruf werden historische Charts separat geladen. Ein fehlgeschlagener Chart-Abruf zeigt eine Fehlermeldung statt erfundener Marktdaten. Es gibt keine automatische Aktualisierung; den Zeitstand zeigt die Statuszeile.

## Daten und externe Dienste

Die Website nutzt die öffentlichen CoinGecko-Endpunkte `/coins/markets` und `/coins/{id}/market_chart`. Erreichbarkeit, CORS, API-Zugang und Anfragelimits hängen vom Anbieter ab. Ohne verfügbaren Zugriff bleiben die Beispieldaten sichtbar; bereits geladene Kurse bleiben bei einem erneuten Abruffehler als letzter Stand erhalten. Es werden keine geheimen API-Schlüssel im Browser hinterlegt. Für garantierten API-Zugang empfiehlt sich ein eigener Server mit geschütztem Schlüssel.

Dokumentation: https://docs.coingecko.com/v3.0.1/reference/coins-markets und https://docs.coingecko.com/v3.0.1/reference/coins-id-market-chart.

Die Schriftarten DM Sans und Manrope werden von Google Fonts geladen; ohne Internet greift die lokale Sans-Serif-Ersatzschrift. Coin-Logos liegen unter `bilder/` und brauchen keine externe Verbindung. Die Merkliste wird nur im lokalen Browser-Speicher gespeichert.

## GitHub Pages

Die Website kann direkt aus dem Root-Verzeichnis des Branches `main` über GitHub Pages ausgeliefert werden. Es ist kein Build erforderlich. Eine bestehende Pages-Konfiguration kann weiterverwendet werden.

Nur zur Information, keine Anlageberatung.
