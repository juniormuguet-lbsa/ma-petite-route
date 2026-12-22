// Les 5 étapes d'un module. Chaque étape reçoit (zone, module, fini).
(function () {
  const JEU = window.JEU, D = JEU.dessins;
  const FORMES = ['danger', 'interdiction', 'obligation', 'indication'];
  const bouton = (t, a = '', c = '') => `<button class="btn ${c}" ${a}>${t}</button>`;
  const avancee = (i, n) => `<div class="avancee" role="img" aria-label="${i} sur ${n}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'fait' : k === i ? 'ici' : ''}"></i>`).join('')}</div>`;
  const vueScene = (s) => (typeof s === 'string' ? D.scene(...JEU.scenes[s]) : D.scene(s, 'Situation de conduite'));
  const retour = (bon, titre, texte, plus = '') =>
    `<div class="retour ${bon ? 'bon' : 'rate'}" role="status" tabindex="-1">${D.mascotte(bon ? 'contente' : 'surprise', bon ? 'saute' : 'freine')}<div><strong>${bon ? '✓' : '✗'} ${titre}</strong><p>${texte}</p>${plus}</div></div>`;
  const montrer = (el) => { el.scrollIntoView({ block: 'nearest', behavior: JEU.animer() ? 'smooth' : 'auto' }); el.focus && el.focus({ preventScroll: true }); };

  // 1. Je découvre : glisser les panneaux vers leur forme
  function decouvrir(zone, m, fini) {
    const liste = JEU.melange(m.decouvrir.panneaux), vus = {}; let i = 0, occupe = false;
    zone.innerHTML = `<h2>${m.decouvrir.consigne}</h2><div class="avance"></div><div class="quai"></div>
      <div class="bacs">${FORMES.map((f) => `<button class="bac" data-f="${f}" aria-label="Forme : ${f}">${D.silhouette(f)}<span class="mot">?</span></button>`).join('')}</div><p class="aide" aria-live="polite">Tu peux aussi toucher la forme.</p>`;
    const quai = zone.querySelector('.quai'), aide = zone.querySelector('.aide');
    function poser() {
      zone.querySelector('.avance').innerHTML = avancee(i, liste.length);
      if (i >= liste.length) {
        JEU.son('bravo');
        quai.innerHTML = D.mascotte('contente', 'saute');
        aide.innerHTML = 'La forme parle avant le dessin.'; aide.insertAdjacentHTML('afterend', bouton('Continuer', 'data-suite', 'grand-btn'));
        zone.querySelector('[data-suite]').onclick = fini; return;
      }
      quai.innerHTML = `<div class="carte-panneau">${D.panneau(liste[i])}</div>`;
      glisser(quai.firstElementChild);
    }
    function deposer(bac) {
      if (occupe || i >= liste.length) return;
      const p = D.PANNEAUX[liste[i]], carte = quai.firstElementChild;
      if (bac.dataset.f === p.famille) {
        occupe = true; JEU.son('bon'); vus[p.famille] = 1;
        bac.querySelector('.mot').textContent = m.familles[p.famille]; bac.classList.add('trouve', 'rebond');
        aide.textContent = p.nom; carte.classList.add('range');
        setTimeout(() => { bac.classList.remove('rebond'); occupe = false; i++; poser(); }, 750);
      } else {
        JEU.son('rate'); aide.textContent = 'Pas cette forme. Regarde le contour et la couleur.';
        carte.style.transform = ''; carte.classList.remove('non'); void carte.offsetWidth; carte.classList.add('non');
      }
    }
    function glisser(carte) {
      let x0, y0, actif = false;
      const bacSous = (e) => { carte.style.pointerEvents = 'none'; const el = document.elementFromPoint(e.clientX, e.clientY); carte.style.pointerEvents = ''; return el && el.closest('.bac'); };
      const survol = (b) => zone.querySelectorAll('.bac').forEach((x) => x.classList.toggle('survol', x === b));
      carte.onpointerdown = (e) => { if (occupe) return; actif = true; x0 = e.clientX; y0 = e.clientY; try { carte.setPointerCapture(e.pointerId); } catch (_) {} carte.classList.remove('non'); carte.classList.add('prise'); };
      carte.onpointermove = (e) => { if (!actif) return; carte.style.transform = `translate(${e.clientX - x0}px,${e.clientY - y0}px) scale(1.06)`; survol(bacSous(e)); };
      const lacher = (e) => { if (!actif) return; actif = false; carte.classList.remove('prise'); survol(null); const b = e.type === 'pointerup' && bacSous(e); if (b) deposer(b); else carte.style.transform = ''; };
      carte.onpointerup = lacher; carte.onpointercancel = lacher;
    }
    zone.querySelectorAll('.bac').forEach((b) => (b.onclick = () => deposer(b)));
    poser();
  }

  // 2. Je comprends : 3 écrans à manipuler
  function comprendre(zone, m, fini) {
    let i = 0;
    const types = {
      echelle(boite, e) {
        let haut = 0;
        const dessiner = () => {
          const o = { intersection: true, adroite: haut === 3, agent: haut < 1, feu: haut < 2 ? 'vert' : null, panneau: haut < 3 ? 'cedez' : null };
          boite.innerHTML = `${D.scene(o, 'Carrefour : ' + e.niveaux[haut][1] + ' commande')}<div class="echelle">${e.niveaux.map((n, k) => `<button class="${k < haut ? 'parti' : k === haut ? 'chef' : ''}" data-k="${k}" ${k !== haut ? 'disabled' : ''}>${k + 1}. ${n[1]}${k === haut ? ' <b>commande</b>' : ''}</button>`).join('')}</div><p class="dit" aria-live="polite">${e.niveaux[haut][2]}</p>`;
          boite.querySelector('.chef').onclick = () => { haut = haut === 3 ? 0 : haut + 1; JEU.son('clic'); dessiner(); };
        };
        dessiner();
      },
      lignes(boite, e) {
        let v = 'tracteur', l = 'continue';
        const dessiner = () => {
          const ok = l === 'tiretsPres';
          const [t, c] = ok ? ['Oui, si c’est sans danger. Je finis avant la fin des tirets.', 'oui'] : v === 'velo' ? ['Oui : je chevauche la ligne, sans la franchir.', 'oui'] : ['Non, je reste derrière. Même très lent.', 'nonn'];
          const choix = (nom, val, act, txt) => `<button data-${nom}="${val}" aria-pressed="${val === act}">${txt}</button>`;
          boite.innerHTML = `${D.scene({ devant: v, ligne: l }, 'Un ' + (v === 'velo' ? 'cycliste' : v) + ' devant toi')}<p class="dit ${c}" aria-live="polite">${c === 'oui' ? '✓' : '✗'} ${t}</p>
            <div class="choix">${choix('v', 'tracteur', v, 'Tracteur')}${choix('v', 'velo', v, 'Vélo')}</div>
            <div class="choix">${choix('l', 'continue', l, 'Continue')}${choix('l', 'continuePres', l, 'Continue de mon côté')}${choix('l', 'tiretsPres', l, 'Tirets de mon côté')}</div>`;
          boite.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { v = b.dataset.v; JEU.son('clic'); dessiner(); }));
          boite.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { l = b.dataset.l; JEU.son('clic'); dessiner(); }));
        };
        dessiner();
      },
      couleurs(boite, e) {
        let c = 'bleu';
        const dessiner = () => {
          const [t, ville, cart, note] = e.couleurs[c];
          boite.innerHTML = `<div class="ciel">${D.grandeDirection(c, ville, cart)}</div><div class="choix quatre">${Object.keys(e.couleurs).map((k) => `<button class="c-${k}" data-c="${k}" aria-pressed="${k === c}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div><p class="dit" aria-live="polite">${t}<br>${note}</p>`;
          boite.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { c = b.dataset.c; JEU.son('clic'); dessiner(); }));
        };
        dessiner();
      }
    };
    function ecran() {
      const e = m.comprendre[i];
      zone.innerHTML = `${avancee(i, m.comprendre.length)}<h2>${e.titre}</h2><p class="consigne">${e.texte}</p><div class="boite"></div><p class="astuce">${e.astuce}</p>
        <div class="bas">${i ? bouton('Retour', 'data-r', 'clair') : ''}${bouton(i < m.comprendre.length - 1 ? 'Suivant' : 'J’ai compris', 'data-s', 'grand-btn')}</div><details class="source"><summary>Source</summary>${e.source}</details>`;
      types[e.type](zone.querySelector('.boite'), e);
      zone.querySelector('[data-s]').onclick = () => { JEU.son('clic'); if (++i < m.comprendre.length) ecran(); else fini(); };
      const r = zone.querySelector('[data-r]'); if (r) r.onclick = () => { i--; ecran(); };
      window.scrollTo(0, 0);
    }
    ecran();
  }

  // 3. Je repère le piège : deux situations presque identiques
  function pieges(zone, m, fini) {
    let i = 0;
    const image = (x) => (x.scene ? vueScene(x.scene) : x.feu ? D.grandFeu(x.feu) : D.grandPanneau(x.panneau, x.panonceau));
    function ecran() {
      const p = m.pieges[i], ordre = JEU.melange(['a', 'b']), large = !!p.a.scene;
      zone.innerHTML = `${avancee(i, m.pieges.length)}<h2>${p.question}</h2><div class="duel ${large ? 'large' : ''}">${ordre.map((k) => `<button data-k="${k}">${image(p[k])}<span class="marque"></span></button>`).join('')}</div><div class="apres"></div>`;
      zone.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
        const bon = b.dataset.k === p.bon; JEU.son(bon ? 'bon' : 'rate');
        zone.querySelectorAll('[data-k]').forEach((x) => { x.disabled = true; const ok = x.dataset.k === p.bon; x.classList.add(ok ? 'juste' : 'faux'); x.querySelector('.marque').textContent = ok ? '✓ Celui-ci' : '✗ Pas lui'; });
        const a = zone.querySelector('.apres');
        a.innerHTML = retour(bon, bon ? 'Bien vu !' : 'C’était le piège', p.explication) + bouton(i < m.pieges.length - 1 ? 'Suivant' : 'Continuer', 'data-s', 'grand-btn') + `<details class="source"><summary>Source</summary>${p.source}</details>`;
        a.querySelector('[data-s]').onclick = () => { if (++i < m.pieges.length) ecran(); else fini(); };
        montrer(a.querySelector('[data-s]'));
      }));
      window.scrollTo(0, 0);
    }
    ecran();
  }

  // 4. Je joue : le tri express, puis « Qui commande ? »
  function jouer(zone, m, fini) {
    const J = m.jouer, tri = JEU.melange(J.tri), chefs = JEU.melange(J.commande); let bons = 0, i = 0;
    const total = tri.length + chefs.length;
    const piste = () => `<div class="piste" role="img" aria-label="${bons} bonnes réponses sur ${total}"><span class="auto" style="left:${(bons / total) * 86}%">${D.mascotte('contente')}</span><span class="arrivee"></span></div>`;
    function tour() {
      const enTri = i < tri.length;
      if (i >= total) {
        JEU.son('bravo'); JEU.confettis();
        zone.innerHTML = `<div class="centre">${D.mascotte('contente', 'saute geante')}<h2>${bons} sur ${total}</h2><p>${bons === total ? 'Parcours parfait !' : bons >= total * 0.75 ? 'Belle route. Tu es prêt pour le test.' : 'Tu peux rejouer, ou passer au test.'}</p>${bouton('Passer au test', 'data-s', 'grand-btn')}${bouton('Rejouer', 'data-r', 'clair')}</div>`;
        zone.querySelector('[data-s]').onclick = fini; zone.querySelector('[data-r]').onclick = () => jouer(zone, m, fini); window.scrollTo(0, 0); return;
      }
      const c = !enTri && chefs[i - tri.length], cles = enTri ? FORMES : Object.keys(J.chefs), juste = enTri ? D.PANNEAUX[tri[i]].famille : c.bon;
      zone.innerHTML = `${piste()}<h2>${enTri ? 'Que veut dire ce panneau ?' : 'Qui commande ici ?'}</h2><div class="${enTri ? 'ciel' : ''}">${enTri ? D.panneau(tri[i], 'entre') : vueScene(c.scene)}</div>
        <div class="quatre-rep">${cles.map((k) => `<button data-k="${k}">${enTri ? m.familles[k] : J.chefs[k]}</button>`).join('')}</div><div class="apres"></div>`;
      zone.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
        const bon = b.dataset.k === juste; if (bon) bons++; JEU.son(bon ? 'bon' : 'rate');
        zone.querySelectorAll('[data-k]').forEach((x) => { x.disabled = true; if (x.dataset.k === juste) { x.classList.add('juste'); x.prepend('✓ '); } else if (x === b) { x.classList.add('faux'); x.prepend('✗ '); } });
        zone.querySelector('.piste').outerHTML = piste();
        const a = zone.querySelector('.apres'), nom = enTri ? D.PANNEAUX[tri[i]].nom : '';
        a.innerHTML = retour(bon, bon ? nom || 'Exact !' : enTri ? nom : 'Regarde encore', enTri ? J.indices[juste] : c.explication) + bouton('Suivant', 'data-s', 'grand-btn');
        a.querySelector('[data-s]').onclick = () => { i++; tour(); }; montrer(a.querySelector('[data-s]'));
      }));
      window.scrollTo(0, 0);
    }
    tour();
  }

  // 5. Je me teste : 10 questions tirées parmi 15, dont au moins 4 pièges
  function tirer(questions) {
    const p = JEU.melange(questions.filter((x) => x.piege)), garde = p.slice(0, 4), ids = new Set(garde.map((x) => x.id));
    return JEU.melange(garde.concat(JEU.melange(questions.filter((x) => !ids.has(x.id))).slice(0, 6)));
  }
  function tester(zone, m, fini) {
    const liste = tirer(m.questions); let i = 0, score = 0; const ratees = [];
    function question() {
      const q = liste[i], rep = JEU.melange(q.reponses), n = q.reponses.filter((r) => r.juste).length;
      zone.innerHTML = `${avancee(i, liste.length)}${vueScene(q.scene)}<h2 class="q">${q.question}</h2><p class="attendu">${n === 1 ? '1 réponse attendue' : n + ' réponses attendues'}</p>
        <div class="reponses">${rep.map((r, k) => `<button data-k="${k}" aria-pressed="false"><b>${'ABCD'[k]}</b><span>${r.texte}</span></button>`).join('')}</div><div class="apres">${bouton('Valider', 'data-v disabled', 'grand-btn')}</div>`;
      const choisis = new Set(), bs = [...zone.querySelectorAll('.reponses button')], v = zone.querySelector('[data-v]');
      bs.forEach((b, k) => (b.onclick = () => {
        if (choisis.has(k)) choisis.delete(k); else { if (n === 1) choisis.clear(); if (choisis.size < n) choisis.add(k); }
        bs.forEach((x, j) => x.setAttribute('aria-pressed', choisis.has(j))); v.disabled = choisis.size !== n; JEU.son('clic');
      }));
      v.onclick = () => {
        const bon = rep.every((r, k) => r.juste === choisis.has(k));
        if (bon) score++; else { ratees.push(q); JEU.sauvegarde.rater(q.id); }
        JEU.son(bon ? 'bon' : 'rate');
        bs.forEach((b, k) => { b.disabled = true; b.classList.add(rep[k].juste ? 'juste' : 'faux'); b.querySelector('b').textContent = rep[k].juste ? '✓' : '✗'; b.querySelector('span').insertAdjacentHTML('beforeend', `${choisis.has(k) ? ' <em>(ton choix)</em>' : ''}<small>${rep[k].pourquoi}</small>`); });
        const a = zone.querySelector('.apres');
        a.innerHTML = retour(bon, bon ? 'Bonne réponse' : 'Sur la route…', bon ? q.aRetenir : q.surLaRoute, bon ? '' : `<p><b>À retenir : ${q.aRetenir}</b></p>`) + (q.piege ? `<p class="piege">Piège : ${q.piege.charAt(0).toLowerCase() + q.piege.slice(1)}.</p>` : '') + bouton(i < liste.length - 1 ? 'Question suivante' : 'Voir mon résultat', 'data-s', 'grand-btn') + `<details class="source"><summary>Source</summary>${q.source}</details>`;
        a.querySelector('[data-s]').onclick = () => { if (++i < liste.length) question(); else resultat(); };
        montrer(a.querySelector('.retour'));
      };
      window.scrollTo(0, 0);
    }
    function resultat() {
      const med = JEU.medailles(score), rec = JEU.sauvegarde.module(m.id); rec.record = Math.max(rec.record, score); if (med) rec.etapes.tester = true; JEU.sauvegarde.ecrire();
      if (med) { JEU.son('bravo'); JEU.confettis(); }
      zone.innerHTML = `<div class="centre">${D.mascotte(med ? 'contente' : 'inquiete', med ? 'saute geante' : 'geante')}<h2>${score} sur 10</h2>${JEU.rangMedailles(med)}<p>${med ? 'Module validé !' : 'Il faut 8 pour valider. Tu y es presque : relis ce qui suit et recommence.'}</p></div>
        ${ratees.length ? `<h3>À revoir</h3><ul class="revoir">${ratees.map((q) => `<li>${q.aRetenir}</li>`).join('')}</ul><p class="petit">Ces questions sont gardées pour ton Garage.</p>` : ''}${bouton('Recommencer le test', 'data-r', med ? 'clair' : 'grand-btn')}${bouton('Retour au module', 'data-s', med ? 'grand-btn' : 'clair')}`;
      zone.querySelector('[data-r]').onclick = () => tester(zone, m, fini); zone.querySelector('[data-s]').onclick = fini; window.scrollTo(0, 0);
    }
    question();
  }

  JEU.rangMedailles = (n) => `<div class="medailles" role="img" aria-label="${n} médaille${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map((k) => `<i class="${k < n ? 'gagnee' : ''}">★</i>`).join('')}</div>`;
  JEU.etapes = [['decouvrir', 'Je découvre', decouvrir], ['comprendre', 'Je comprends', comprendre], ['pieges', 'Je repère le piège', pieges], ['jouer', 'Je joue', jouer], ['tester', 'Je me teste', tester]];
  JEU.tirer = tirer;
})();
