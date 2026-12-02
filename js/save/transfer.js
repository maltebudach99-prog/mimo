// Spielstand-Übergabe per Adress-Fragment (Release 0.3.3, Umzug nach mimofantasy.de).
// Die alte Adresse (Umzugsseite, umzug/umzug.js) öffnet https://mimofantasy.de/#umzug=z.<…> (komprimiert) bzw.
// #umzug=p.<…> (unkomprimiert). Das Fragment wird beim Start sofort aus der Adresszeile entfernt; der Inhalt ist die
// .mbsave-Hülle als JSON und wird danach wie ein Import geprüft (saveManager.inspectImport: Prüfsumme, Spiel, Migration).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const FRAGMENT = '#umzug=';

  function base64UrlToBytes(text) {
    let b64 = String(text).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  async function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') throw new Error('no-decompression');
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new TextDecoder('utf-8', { fatal: true }).decode(await new Response(stream).arrayBuffer());
  }

  G.saveTransfer = Object.freeze({
    // Liest das Übergabe-Fragment und entfernt es sofort aus der Adresse. Gibt den Inhalt zurück oder null.
    takeFromLocation(loc, hist) {
      const hash = loc && loc.hash ? loc.hash : '';
      if (hash.indexOf(FRAGMENT) !== 0) return null;
      try {
        hist.replaceState(null, '', loc.pathname + loc.search);
      } catch (err) {
        loc.hash = ''; // Rückfall: Fragment leeren
      }
      return hash.slice(FRAGMENT.length);
    },

    // Inhalt → JSON-Text der Hülle (danach saveManager.inspectImport). Wirft G.SaveError bei kaputten Daten.
    async decode(payload) {
      const p = String(payload || '');
      const kind = p.slice(0, 2);
      try {
        if (kind === 'z.') return await inflate(base64UrlToBytes(p.slice(2)));
        if (kind === 'p.') return new TextDecoder('utf-8', { fatal: true }).decode(base64UrlToBytes(p.slice(2)));
      } catch (err) {
        if (err && err.message === 'no-decompression') throw new G.SaveError(G.t('transfer.noDecompression'));
      }
      throw new G.SaveError(G.t('transfer.corrupt'));
    },
  });
})();
