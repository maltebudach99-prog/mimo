# ALTCHA-Widget (selbst ausgeliefert)

- Datei: `widget.js` – ALTCHA-Widget Version 3.2.1 (enthält Svelte), unverändert übernommen am 02.12.2026 von
  `https://api.formdall.de/api/v1/altcha/widget.js` (Formdall liefert das offizielle ALTCHA-Widget aus).
- Zweck: Spamschutz für `kontakt.html`. Die Rechenaufgabe kommt von Formdall (`api.formdall.de/api/v1/altcha/challenge`),
  das Skript selbst wird von mimofantasy.de ausgeliefert – kein Laden von fremden Servern.
- Geprüft: keine Nachlade-Imports, Netzwerkzugriff nur auf die eingestellte `challenge`-Adresse (kein `verifyUrl`
  gesetzt), Rechen-Worker aus eingebettetem Code, Cookie nur bei aktiver Option `setCookie` (hier nicht gesetzt).
- Lizenz: ALTCHA ist Open Source unter der MIT-Lizenz (https://github.com/altcha-org/altcha), Svelte ebenfalls MIT.
  Den Lizenztext vor einer Veröffentlichung auf Steam/als App mit ausliefern.
- Aktualisieren: neue Version von derselben Adresse laden, erneut prüfen (Netzwerk/Cookies), Datum oben anpassen.
