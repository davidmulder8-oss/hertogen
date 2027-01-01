'use strict';
// Officiële partner. Verkocht? Vul naam en link in, dan staat hij onderaan de pagina. Leeg = plek vrij
const PARTNER = {naam:'', url:''};
if(PARTNER.naam){
  document.querySelectorAll('.partnerplek').forEach(e => { e.textContent = 'Officiële partner van Slokske: ' + PARTNER.naam; e.href = PARTNER.url; e.rel = 'sponsored noopener'; });
}
// menu op de telefoon sluiten na een keuze
document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => { a.closest('details').open = false; }));

const vraag = document.getElementById('aanvraagform'), merk = document.getElementById('merknaam');
const zetKeuze = v => { if(vraag && [...vraag.pakket.options].some(o => o.value === v)) vraag.pakket.value = v; };
document.querySelectorAll('[data-kies]').forEach(a => a.addEventListener('click', () => zetKeuze(a.dataset.kies)));
if(merk) merk.addEventListener('input', () => { const n = merk.value.trim(); document.querySelectorAll('[data-merk]').forEach(e => { e.textContent = n || 'Jouw bedrijf'; }); if(vraag) vraag.bedrijf.value = n; });
if(vraag) vraag.addEventListener('submit', async e => {
  e.preventDefault();
  const f = vraag, fout = f.querySelector('.fout'), knop = f.querySelector('button'), v = k => f[k].value.trim();
  const mis = (k, t) => { fout.textContent = t; fout.hidden = false; if(k) f[k].focus(); };
  fout.hidden = true;
  if(!v('naam')) return mis('naam', 'Vul je naam in.');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) return mis('email', 'Vul een geldig e-mailadres in.');
  if(/Kroeg|zaak/.test(v('pakket')) && !v('adres')) return mis('adres', 'Vul het adres van je zaak in, dan kunnen we je op de kaart zetten.');
  knop.disabled = true; knop.textContent = 'Versturen...';
  try{
    const r = await fetch('https://slokkie-acc.slokkie.workers.dev/adv', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({naam:v('naam'), bedrijf:v('bedrijf'), email:v('email'), pakket:v('pakket'), web:f.web.value, bericht:(v('adres') ? 'Adres: ' + v('adres') + '\n' : '') + v('bericht')})}), j = await r.json();
    if(!j.ok) throw new Error(j.err || '');
    const p = document.createElement('p'); p.className = 'gelukt'; p.setAttribute('role', 'status'); p.textContent = 'Bedankt, we hebben je aanvraag ontvangen. Je krijgt binnen een dag een mail van ons. Zie je niks, kijk dan ook even in je spam.'; f.replaceChildren(p);
  }catch(x){ knop.disabled = false; knop.textContent = 'Aanvraag versturen'; mis('', x.message && !/fetch/i.test(x.message) ? x.message : 'Versturen lukte niet. Probeer het nog een keer.'); }
});

// op je eigen computer gaan de knoppen naar de lokale Slokske (poort 8193), online naar slokske.nl
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))
  document.querySelectorAll('[data-app]').forEach(a => { a.href = 'http://localhost:8193/' + a.dataset.app; });
