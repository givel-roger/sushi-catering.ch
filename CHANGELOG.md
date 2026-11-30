# Changelog

## v1.5.0
- Cockpit komplett überarbeitet: Neue Bewerbungen rot markiert, Statusfilter mit Zählern
- Detail-Dialog mit allen Infos: Kontaktdaten, Funnel-Daten, Quelle/Medium, Notizen
- Bearbeiten-Button: Name, E-Mail, Telefon und Notizen direkt im Cockpit ändern
- Löschen-Button mit Bestätigungsdialog
- Beschreibungsbox oben erklärt was das Cockpit ist
- API: DELETE-Endpoint und Edit-Felder (editName, editEmail, editPhone) hinzugefügt

## v1.4.2
- Datenschutz-Fix: Yorokobi-API-Aufruf entfernt — Bewerberdaten werden nicht mehr an fremdes System (yorokobi.ch) gesendet
- Bewerbungen laufen nur noch über eigene Brevo-Mail + lokale Speicherung

## v1.4.1
- Fix: DATA_DIR aus Umgebungsvariable lesen statt process.cwd()
- Behebt 500-Fehler im standalone Build (Release-Verzeichnis ist read-only)

## v1.4.0
- Login mit E-Mail + Passwort statt statischem Zugangscode
- Passwort vergessen / zurücksetzen per E-Mail (Brevo)
- Erster Aufruf zeigt Setup-Formular für Admin-Account
- Sichere check-setup Action (kein Dummy-User mehr)
- Session-Token-basierte Authentifizierung (7 Tage gültig)

## v1.0.6
- Logos grösser und schärfer dargestellt (h-12 Nav, h-14 Footer)
- Doppelten "Confiserie Bachmann"-Text neben Logos entfernt

## v1.0.5
- Offizielle Bachmann-Logos (PNG) statt heruntergeladenem SVG
- Nav: braunes Logo, Footer: pinkes Logo auf dunklem Hintergrund

## v1.0.4
- Footer: Kontakt auf LeadHunter umgestellt (Irma Eckermann, info@leadhunter.ch)
- Impressum: Ansprechpartnerin statt HR-Kontakt Bachmann

## v1.0.3
- Telefonnummer im Footer und Impressum auf LeadHunter-Nummer geändert (+41 79 419 00 70)

## v1.0.2
- Restyling im Confiserie Bachmann CI: Braun (#351A00) + Rosa (#F083B2)
- Offizielles Bachmann-Logo (SVG) in Navigation und Footer
- Fonts: Nunito (Body) + Abril Fatface (Display-Überschriften)
- Farben, Gradients und Akzente durchgehend angepasst

## v1.0.1
- Versionsanzeige im Footer (unten links)

## v1.0.0
- Stellentrichter für Confiserie Bachmann "Teamleiter Operativer Einkauf (m/w/d)"
- Komplette Landing Page mit Hero, Rollenübersicht, Benefits
- 4-Schritt Bewerbungsfunnel (Erfahrung → Führung → Sprachen → Kontakt)
- Automatisches Scoring (Top-Kandidat / Guter Fit / Prüfen)
- Bewerbungs-Cockpit unter /cockpit mit Status-Management und Notizen
- Dokumenten-Upload (Lebenslauf, Zeugnisse) mit Chunk-Upload
- Werbequellen-Tracking (UTM, fbclid, ttclid)
- FAQ-Sektion mit stellenspezifischen Fragen
- Datenschutz und Impressum angepasst
- Domain: operativer-einkauf.ch
