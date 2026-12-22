// Navigation : carte, quartier, module, réglages.
(function () {
  const JEU = window.JEU, D = JEU.dessins, S = JEU.sauvegarde, app = document.getElementById('app');
  Object.keys(JEU.modules).forEach((id) => (JEU.modules[id].id = id));
  const entete = (titre, vers) => `<header>${vers !== null ? `<a class="rond" href="${vers}" aria-label="Retour"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></a>` : ''}<h1>${titre}</h1><a class="rond" href="#/reglages" aria-label="Réglages"><svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></a></header>`;
  const appliquer = () => document.body.classList.toggle('sans-anim', !JEU.animer());

  // Guide d'installation : seulement sur iPhone, tant que le jeu n'est pas ouvert depuis son icône
  const installee = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const guide = () => (/iPhone|iPod/.test(navigator.userAgent) && !installee() && !S.etat.reglages.guideVu)
    ? `<section class="guide"><h2>Installe le jeu</h2><ol><li>Dans Safari, touche <b>Partager</b> (parfois rangé sous <b>•••</b>).</li><li>Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</li><li>Joue toujours depuis l’icône : ta progression y sera gardée.</li></ol><button class="btn clair" data-guide>Plus tard</button></section>` : '';

  function carte() {
    const rec = S.module('signalisation').record, garage = Object.keys(S.etat.garage).length;
    const pas = 118, h = JEU.quartiers.length * pas + 30;
    const pt = (i) => [i % 2 ? 262 : 98, 62 + i * pas];
    let d = 'M98 62'; for (let i = 1; i < JEU.quartiers.length; i++) { const [a, b] = pt(i - 1), [x, y] = pt(i); d += `C${a} ${b + 70} ${x} ${y - 70} ${x} ${y}`; }
    const decor = JEU.quartiers.map((_, i) => { const y = 74 + i * pas; return i % 2 ? D.arbre(48, y, 1) + D.arbre(88, y + 14, 0.7) : D.maison(300, y, 0.95, JEU.quartiers[(i + 3) % 10].couleur) + D.arbre(248, y + 6, 0.65); }).join('');
    app.innerHTML = `${entete('Ma petite route', null)}<main><section class="accueil">${D.mascotte('contente')}<div><p>${rec ? (rec >= 8 ? 'Signalisation validée. Vise les trois étoiles !' : 'On reprend la Signalisation ?') : 'Salut ! On commence par les panneaux ?'}</p><a class="btn" href="#/module/signalisation">${rec ? 'Reprendre' : 'Démarrer'}</a></div></section>${guide()}
      ${garage ? `<p class="garage">Garage : ${garage} question${garage > 1 ? 's' : ''} à revoir. Il ouvrira bientôt.</p>` : ''}
      <nav class="tapis" style="aspect-ratio:360/${h}" aria-label="Quartiers"><svg viewBox="0 0 360 ${h}" aria-hidden="true">${decor}<path d="${d}" fill="none" stroke="#1b2a41" stroke-width="42" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#59636f" stroke-width="36" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="13 12"/></svg>
      ${JEU.quartiers.map((q, i) => { const [x, y] = pt(i), ok = !!q.modules; return `<a class="quartier ${ok ? '' : 'bientot'}" style="left:${(x / 360) * 100}%;top:${(y / h) * 100}%;--c:${q.couleur}" href="#/quartier/${q.n}"><b>${q.n}</b><span>${q.nom}</span>${ok ? '' : '<small>bientôt</small>'}</a>`; }).join('')}</nav></main>`;
    const g = app.querySelector('[data-guide]'); if (g) g.onclick = () => { S.etat.reglages.guideVu = true; S.ecrire(); g.closest('.guide').remove(); };
  }

  function quartier(n) {
    const q = JEU.quartiers.find((x) => x.n === +n); if (!q) return carte();
    const lignes = (q.modules || []).map(([id, nom]) => id
      ? `<a class="ligne" href="#/module/${id}"><span>${nom}</span>${JEU.rangMedailles(JEU.medailles(S.module(id).record))}</a>` : `<div class="ligne ferme"><span>${nom}</span><small>bientôt</small></div>`).join('');
    app.innerHTML = `${entete(q.nom, '#/')}<main>${lignes || `<div class="centre">${D.mascotte('inquiete', 'geante')}<h2>Quartier en chantier</h2><p>Il ouvrira après le prototype.</p><a class="btn grand-btn" href="#/">Retour à la carte</a></div>`}</main>`;
  }

  function module(id) {
    const m = JEU.modules[id]; if (!m) return carte();
    const r = S.module(id), suite = JEU.etapes.find(([k]) => !r.etapes[k]) || JEU.etapes[4];
    app.innerHTML = `${entete(m.titre, '#/quartier/' + m.theme)}<main><ol class="etapes">${JEU.etapes.map(([k, nom], i) => `<li><a class="ligne ${r.etapes[k] ? 'faite' : ''} ${k === suite[0] ? 'suite' : ''}" href="#/module/${id}/${k}"><b>${r.etapes[k] ? '✓' : i + 1}</b><span>${nom}</span>${k === suite[0] ? '<small>à faire</small>' : ''}</a></li>`).join('')}</ol>
      <div class="centre">${JEU.rangMedailles(JEU.medailles(r.record))}<p>${r.record ? 'Meilleur score : ' + r.record + ' sur 10' : 'Une étoile à 8, deux à 9, trois à 10.'}</p></div></main>`;
  }

  function etape(id, cle) {
    const m = JEU.modules[id], i = JEU.etapes.findIndex(([k]) => k === cle); if (!m || i < 0) return carte();
    app.innerHTML = `${entete(JEU.etapes[i][1], '#/module/' + id)}<main class="zone"></main>`;
    JEU.etapes[i][2](app.querySelector('.zone'), m, () => {
      if (cle !== 'tester') { S.module(id).etapes[cle] = true; S.ecrire(); }
      location.hash = i < 4 ? `#/module/${id}/${JEU.etapes[i + 1][0]}` : `#/module/${id}`;
    });
  }

  function reglages() {
    const g = S.etat.reglages, inter = (k, nom) => `<button class="ligne" role="switch" aria-checked="${g[k]}" data-g="${k}"><span>${nom}</span><small>${g[k] ? 'Activé' : 'Coupé'}</small></button>`;
    app.innerHTML = `${entete('Réglages', '#/')}<main>${inter('son', 'Sons')}${inter('anim', 'Animations')}
      <h2>Ma progression</h2><p>Elle reste dans ce navigateur. Garde une copie de temps en temps.</p>
      <button class="btn" data-export>Exporter</button><label class="btn clair">Importer<input type="file" accept=".json,application/json" data-import></label><button class="btn clair" data-efface>Tout effacer</button><p class="info" role="status"></p></main>`;
    const info = app.querySelector('.info');
    app.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { g[b.dataset.g] = !g[b.dataset.g]; S.ecrire(); appliquer(); JEU.son('clic'); reglages(); }));
    app.querySelector('[data-export]').onclick = async () => {
      const f = new File([S.exporter()], 'progression-code.json', { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); info.textContent = 'Copie enregistrée.';
    };
    app.querySelector('[data-import]').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const ok = S.importer(await f.text()); if (ok) { appliquer(); reglages(); } app.querySelector('.info').textContent = ok ? 'Progression retrouvée.' : 'Ce fichier ne vient pas du jeu. Rien n’a changé.'; };
    app.querySelector('[data-efface]').onclick = (e) => { if (e.target.dataset.sur) { S.effacer(); appliquer(); reglages(); app.querySelector('.info').textContent = 'Progression effacée.'; } else { e.target.dataset.sur = 1; e.target.textContent = 'Toucher encore pour effacer'; } };
  }

  function route() {
    const [, a, b, c] = location.hash.split('/');
    appliquer();
    if (a === 'quartier') quartier(b); else if (a === 'module' && c) etape(b, c); else if (a === 'module') module(b); else if (a === 'reglages') reglages(); else carte();
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', route); route();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
