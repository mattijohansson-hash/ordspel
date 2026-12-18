/* Gemensamma funktioner för de enkla spelen.
   Spelen ligger i spel/<namn>/ och hittar ordbanken två mappar upp. */
const Ordspel = (() => {
  const BAS = '../../';

  const blanda = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const spara = (k, v) => { try { localStorage.setItem('ordspel-' + k, JSON.stringify(v)); } catch (e) {} };
  const hamta = (k, std) => { try { const v = localStorage.getItem('ordspel-' + k); return v ? JSON.parse(v) : std; } catch (e) { return std; } };

  // Uppläsning med webbläsarens svenska röst (finns på de flesta mobiler och datorer)
  let rost = null;
  const hittaRost = () => {
    if (!('speechSynthesis' in window)) return;
    const r = speechSynthesis.getVoices();
    rost = r.find(v => v.lang === 'sv-SE') || r.find(v => v.lang && v.lang.startsWith('sv')) || null;
  };
  if ('speechSynthesis' in window) { hittaRost(); speechSynthesis.onvoiceschanged = hittaRost; }
  const harLjud = () => 'speechSynthesis' in window;
  const tala = text => {
    if (!harLjud() || !hamta('ljud', true)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'sv-SE'; u.rate = 0.85;
    if (rost) u.voice = rost;
    speechSynthesis.speak(u);
  };

  const medArtikel = o => (o.artikel ? o.artikel + ' ' : '') + o.ord;

  async function laddaOrdbanker() {
    const lista = await fetch(BAS + 'ordbank/ordbanker.json').then(r => r.json());
    return Promise.all(lista.map(x => fetch(BAS + 'ordbank/' + x.fil).then(r => r.json())));
  }

  /* Visar val av nivå och tema. När deltagaren trycker Börja anropas start(ordlista, temanamn).
     krav: { bild: true } = bara ord som har en bild, minOrd = minsta antal ord i temat */
  async function valjare(el, krav, start) {
    el.innerHTML = '<p class="dim">Laddar ord …</p>';
    let banker;
    try { banker = await laddaOrdbanker(); }
    catch (e) { el.innerHTML = '<p class="meddelande fel">Orden kunde inte laddas. Ladda om sidan.</p>'; return; }

    const filtrera = t => t.ord.filter(o => o.ord && (!krav.bild || o.bild));
    banker.forEach(b => b.teman = b.teman.filter(t => filtrera(t).length >= (krav.minOrd || 1)));
    banker = banker.filter(b => b.teman.length);

    let bi = Math.min(hamta('bank', 0), banker.length - 1);
    let tema = hamta('tema', null);

    const rita = () => {
      const b = banker[bi];
      if (!b.teman.some(t => t.namn === tema)) tema = b.teman[0].namn;
      el.innerHTML = `
        <div class="val">
          ${banker.length > 1 ? `<h2>Nivå</h2><div class="chips">${banker.map((x, i) =>
            `<button class="chip${i === bi ? ' på' : ''}" data-bank="${i}">${x.namn}</button>`).join('')}</div>` : ''}
          <h2>Välj tema</h2>
          <div class="chips">${b.teman.map(t =>
            `<button class="chip${t.namn === tema ? ' på' : ''}" data-tema="${t.namn}">${t.namn}</button>`).join('')}</div>
          <p style="margin-top:20px"><button class="knapp" data-start>Börja</button></p>
        </div>`;
      // Spelet kan lägga till egna val (t.ex. antal par) före Börja-knappen
      if (krav.extra) krav.extra(el.querySelector('.val'));
    };
    el.onclick = e => {
      const k = e.target.closest('button'); if (!k) return;
      if (k.dataset.bank) { bi = +k.dataset.bank; spara('bank', bi); rita(); }
      else if (k.dataset.tema) { tema = k.dataset.tema; spara('tema', tema); rita(); }
      else if ('start' in k.dataset) {
        const t = banker[bi].teman.find(t => t.namn === tema);
        el.onclick = null;
        start(filtrera(t), t.namn);
      }
    };
    rita();
  }

  // Ljudknapp som slår av/på uppläsning för alla spel
  function ljudknapp(knapp) {
    if (!harLjud()) { knapp.hidden = true; return; }
    const uppdatera = () => {
      const på = hamta('ljud', true);
      knapp.textContent = på ? '🔊' : '🔇';
      knapp.setAttribute('aria-label', på ? 'Stäng av ljud' : 'Sätt på ljud');
    };
    knapp.onclick = () => { spara('ljud', !hamta('ljud', true)); uppdatera(); };
    uppdatera();
  }

  return { blanda, tala, harLjud, medArtikel, valjare, ljudknapp, spara, hamta };
})();
