// Tous les dessins du jeu, en SVG. Aucun fichier image externe.
(function () {
  const JEU = (window.JEU = window.JEU || {});
  const R = '#d7262e', B = '#1f5fbf', J = '#ffc91f', N = '#1b2a41', W = '#ffffff', V = '#1f8a4c';

  // ---------- Formes de base, dans une boîte de 100 x 100 ----------
  const triangle = (dedans, fond = W) =>
    `<path d="M50 6 95 86H5Z" fill="${R}" stroke="${R}" stroke-width="8" stroke-linejoin="round"/>
     <path d="M50 24 80 77H20Z" fill="${fond}" stroke="${fond}" stroke-width="3" stroke-linejoin="round"/>${dedans}`;
  const interdit = (dedans, fond = W) =>
    `<circle cx="50" cy="50" r="47" fill="${W}"/><circle cx="50" cy="50" r="45" fill="${R}"/><circle cx="50" cy="50" r="33" fill="${fond}"/>${dedans}`;
  const obligation = (dedans) =>
    `<circle cx="50" cy="50" r="47" fill="${W}"/><circle cx="50" cy="50" r="44" fill="${B}"/>${dedans}`;
  const carre = (dedans) =>
    `<rect x="4" y="4" width="92" height="92" rx="9" fill="${W}"/><rect x="8" y="8" width="84" height="84" rx="6" fill="${B}"/>${dedans}`;
  const losange = (dedans = '') =>
    `<g stroke-linejoin="round"><path d="M50 3 97 50 50 97 3 50Z" fill="${W}" stroke="${N}" stroke-width="3"/><path d="M50 22 78 50 50 78 22 50Z" fill="${J}" stroke="${N}" stroke-width="2.5"/></g>${dedans}`;
  const texte = (t, x, y, taille, couleur) =>
    `<text x="${x}" y="${y}" font-size="${taille}" font-weight="800" fill="${couleur}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif">${t}</text>`;
  const pieton = (x, y, k, c) =>
    `<g transform="translate(${x} ${y}) scale(${k})" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="0" cy="-19" r="4.5" fill="${c}" stroke="none"/><path d="M0-11 1 5M1 5 9 19M1 5-7 19M0-8 10 1M0-8-9 0"/></g>`;
  const petiteVoiture = (x, y, c) =>
    `<g fill="${c}"><path d="M${x - 8} ${y - 2}l3-8h10l3 8z"/><rect x="${x - 10}" y="${y - 3}" width="20" height="10" rx="2"/><rect x="${x - 9}" y="${y + 6}" width="5" height="5"/><rect x="${x + 4}" y="${y + 6}" width="5" height="5"/></g>`;
  const flecheHaut = (c) => `<path d="M50 20 70 44H57V80H43V44H30Z" fill="${c}"/>`;
  const flecheDroite = (c) => `<path d="M80 50 58 32V43H28V57H58V68Z" fill="${c}"/>`;

  const PANNEAUX = {
    virage: { nom: 'Virage à droite', famille: 'danger', svg: triangle(`<path d="M44 72V56Q44 47 53 47H56" fill="none" stroke="${N}" stroke-width="7"/><path d="M55 38 67 47 55 56Z" fill="${N}"/>`) },
    dos: { nom: "Ralentisseur de type dos-d'âne", famille: 'danger', svg: triangle(`<path d="M28 71H72V67H64Q50 45 36 67H28Z" fill="${N}"/>`) },
    pietonDanger: { nom: 'Passage pour piétons', famille: 'danger', svg: triangle(`${pieton(50, 55, 0.75, N)}<path d="M31 74h7M42 74h7M53 74h7M64 74h7" stroke="${N}" stroke-width="4"/>`) },
    feuxDanger: { nom: 'Annonce de feux tricolores', famille: 'danger', svg: triangle(`<rect x="42" y="38" width="16" height="38" rx="5" fill="${N}"/><circle cx="50" cy="45" r="5" fill="${R}"/><circle cx="50" cy="57" r="5" fill="${J}"/><circle cx="50" cy="69" r="5" fill="#35c46a"/>`) },
    travaux: { nom: 'Travaux', famille: 'danger', svg: triangle(`<g stroke="${N}" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="46" cy="43" r="4" fill="${N}" stroke="none"/><path d="M45 50 42 62 48 74M42 62 34 74M45 52 55 60M50 50 64 72"/></g><path d="M58 75Q66 62 75 75Z" fill="${N}"/>`, J) },
    prioriteDroite: { nom: 'Priorité à droite à la prochaine intersection', famille: 'danger', svg: triangle(`<path d="M38 45 62 71M62 45 38 71" stroke="${N}" stroke-width="8"/>`) },
    fleche: { nom: 'Priorité à la prochaine intersection', famille: 'danger', svg: triangle(`<path d="M50 34 60 48H54V74H46V48H40Z" fill="${N}"/><path d="M34 61H66" stroke="${N}" stroke-width="5"/>`) },
    sensInterdit: { nom: 'Sens interdit', famille: 'interdiction', svg: `<circle cx="50" cy="50" r="47" fill="${W}"/><circle cx="50" cy="50" r="45" fill="${R}"/><rect x="18" y="41" width="64" height="18" fill="${W}"/>` },
    limite50: { nom: 'Vitesse limitée à 50', famille: 'interdiction', svg: interdit(texte('50', 50, 64, 38, N)) },
    limite30: { nom: 'Vitesse limitée à 30', famille: 'interdiction', svg: interdit(texte('30', 50, 64, 38, N)) },
    depasser: { nom: 'Interdiction de dépasser', famille: 'interdiction', svg: interdit(petiteVoiture(37, 50, R) + petiteVoiture(63, 50, N)) },
    gaucheInterdit: { nom: 'Interdiction de tourner à gauche', famille: 'interdiction', svg: interdit(`<path d="M60 72V50H45" fill="none" stroke="${N}" stroke-width="8"/><path d="M47 38 30 50 47 62Z" fill="${N}"/><path d="M27 27 73 73" stroke="${R}" stroke-width="7"/>`) },
    stationnement: { nom: 'Stationnement interdit', famille: 'interdiction', svg: interdit(`<path d="M27 27 73 73" stroke="${R}" stroke-width="10"/>`, B) },
    arretInterdit: { nom: 'Arrêt et stationnement interdits', famille: 'interdiction', svg: interdit(`<path d="M27 27 73 73M73 27 27 73" stroke="${R}" stroke-width="10"/>`, B) },
    droiteOblig: { nom: 'Obligation de tourner à droite', famille: 'obligation', svg: obligation(flecheDroite(W)) },
    toutDroit: { nom: "Obligation d'aller tout droit", famille: 'obligation', svg: obligation(flecheHaut(W)) },
    mini30: { nom: 'Vitesse minimale obligatoire : 30', famille: 'obligation', svg: obligation(texte('30', 50, 65, 42, W)) },
    parking: { nom: 'Lieu aménagé pour le stationnement', famille: 'indication', svg: carre(texte('P', 50, 76, 72, W)) },
    sensUnique: { nom: 'Circulation à sens unique', famille: 'indication', svg: carre(flecheHaut(W)) },
    passagePieton: { nom: 'Passage pour piétons', famille: 'indication', svg: carre(`<path d="M50 18 82 76H18Z" fill="${W}"/>${pieton(50, 54, 0.72, N)}<path d="M29 72h8M42 72h8M55 72h8" stroke="${N}" stroke-width="4"/>`) },
    impasse: { nom: 'Impasse', famille: 'indication', svg: carre(`<rect x="43" y="38" width="14" height="44" fill="${W}"/><rect x="26" y="22" width="48" height="16" fill="${R}" stroke="${W}" stroke-width="3"/>`) },
    cedez: { nom: 'Cédez le passage', famille: 'priorite', svg: `<path d="M50 92 5 12H95Z" fill="${R}" stroke="${R}" stroke-width="8" stroke-linejoin="round"/><path d="M50 70 24 25H76Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>` },
    stop: { nom: 'Stop', famille: 'priorite', svg: `<path d="M31 4H69L96 31V69L69 96H31L4 69V31Z" fill="${W}"/><path d="M33 9H67L91 33V67L67 91H33L9 67V33Z" fill="${R}"/>${texte('STOP', 50, 60, 28, W)}` },
    prioritaire: { nom: 'Route prioritaire', famille: 'priorite', svg: losange() },
    finPrioritaire: { nom: 'Fin de route prioritaire', famille: 'priorite', svg: losange(`<path d="M27 73 73 27" stroke="${N}" stroke-width="7"/>`) }
  };

  const signe = (id, x, y, t) => `<g transform="translate(${x} ${y}) scale(${t / 100})">${PANNEAUX[id].svg}</g>`;
  const panneau = (id, classe = '') =>
    `<svg class="panneau ${classe}" viewBox="0 0 100 100" role="img" aria-label="${PANNEAUX[id].nom}">${PANNEAUX[id].svg}</svg>`;

  // Panonceau : { texte: '800 m', etendue: true }
  function panonceau(p, x, y, l) {
    const h = l * 0.42, cx = x + l / 2, cy = y + h / 2;
    const fl = (fx) => `<path d="M${fx} ${y + h - 4}V${y + 9}" stroke="${N}" stroke-width="2.6"/><path d="M${fx - 4.5} ${y + 11}L${fx} ${y + 3.5}L${fx + 4.5} ${y + 11}Z" fill="${N}"/>`;
    return `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="3" fill="${W}" stroke="${N}" stroke-width="1.5"/>` +
      texte(p.texte, cx, cy + l * 0.085, l * (p.etendue ? 0.2 : 0.25), N) +
      (p.etendue ? fl(x + 9) + fl(x + l - 9) : '');
  }

  const DIR = { bleu: [B, W], vert: [V, W], blanc: [W, N], jaune: [J, N] };
  function direction(couleur, ville, x, y, l, gauche) {
    const [f, t] = DIR[couleur], h = l * 0.32;
    if (gauche) return `<path d="M${x + l} ${y}H${x + h / 2}L${x} ${y + h / 2}L${x + h / 2} ${y + h}H${x + l}Z" fill="${f}" stroke="${t}" stroke-width="2.5" stroke-linejoin="round"/>` + texte(ville, x + l * 0.56, y + h * 0.69, l * 0.17, t);
    return `<path d="M${x} ${y}H${x + l - h / 2}L${x + l} ${y + h / 2}L${x + l - h / 2} ${y + h}H${x}Z" fill="${f}" stroke="${t}" stroke-width="2.5" stroke-linejoin="round"/>` +
      texte(ville, x + l * 0.44, y + h * 0.69, l * 0.17, t);
  }
  const CART = { A: [R, W], N: [R, W], D: [J, N], M: ['#35b8e0', N], C: [W, N], E: [V, W] };
  function cartouche(nom, x, y, l) {
    const [f, t] = CART[nom[0]];
    return `<rect x="${x}" y="${y}" width="${l}" height="${l * 0.5}" rx="4" fill="${f}" stroke="${W}" stroke-width="2"/><rect x="${x - 1.5}" y="${y - 1.5}" width="${l + 3}" height="${l * 0.5 + 3}" rx="5" fill="none" stroke="${N}" stroke-width="1.5"/>` + texte(nom, x + l / 2, y + l * 0.37, l * 0.32, t);
  }

  // ---------- Vue conducteur, 360 x 220 ----------
  const lerp = (a, b, t) => a + (b - a) * t;
  const yy = (t) => 95 + 125 * t;
  // u : -1 bord gauche, 0 axe, 1 bord droit ; t : 0 horizon, 1 bas de l'image
  function xx(u, t) {
    const g = lerp(171, -80, t), c = lerp(180, 122, t), d = lerp(189, 324, t);
    return u < 0 ? lerp(c, g, -u) : lerp(c, d, u);
  }
  const bande = (u, t0, t1, e, coul = W) => {
    const w0 = e * (0.12 + t0), w1 = e * (0.12 + t1);
    return `<path d="M${xx(u, t0) - w0} ${yy(t0)}H${xx(u, t0) + w0}L${xx(u, t1) + w1} ${yy(t1)}H${xx(u, t1) - w1}Z" fill="${coul}"/>`;
  };
  const tirets = (u, e, n = 6, plein = 0.45) => {
    let s = '';
    for (let i = 0; i < n; i++) { const a = Math.pow(i / n, 1.8), b = Math.pow((i + plein) / n, 1.8); s += bande(u, a, b, e); }
    return s;
  };
  function marquage(type) {
    if (type === 'continue') return bande(0, 0, 1, 4);
    if (type === 'discontinue') return tirets(0, 4);
    if (type === 'tiretsPres') return bande(-0.05, 0, 1, 3.4) + tirets(0.07, 3.4);
    if (type === 'continuePres') return tirets(-0.05, 3.4) + bande(0.07, 0, 1, 3.4);
    if (type === 'rabattement') {
      const f = (t, k) => { const x = xx(0.02, t), y = yy(t); return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16 20Q-15 -2 8 -10" fill="none" stroke="${W}" stroke-width="8"/><path d="M3 -23 26 -14 9 3Z" fill="${W}"/></g>`; };
      return bande(0, 0, 0.13, 5) + tirets(0, 4, 7, 0.7) + f(0.38, 0.75) + f(0.78, 1.25);
    }
    return '';
  }

  const tracteur = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
    <rect x="-21" y="-62" width="42" height="36" rx="5" fill="#2f9e58" stroke="${N}" stroke-width="3"/><rect x="-15" y="-56" width="30" height="18" rx="2" fill="#cfeaf7"/>
    <rect x="-17" y="-28" width="34" height="20" fill="#26814a" stroke="${N}" stroke-width="3"/>
    <rect x="-34" y="-37" width="17" height="38" rx="6" fill="${N}"/><rect x="17" y="-37" width="17" height="38" rx="6" fill="${N}"/>
    <circle cx="-11" cy="-19" r="3.5" fill="${R}"/><circle cx="11" cy="-19" r="3.5" fill="${R}"/>
    <rect x="-13" y="-13" width="26" height="9" rx="2" fill="${W}"/>${texte('25', 0, -5.5, 8, N)}</g>`;
  const velo = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
    <rect x="-3" y="-24" width="6" height="25" rx="3" fill="${N}"/><path d="M-11-24H11" stroke="${N}" stroke-width="4" stroke-linecap="round"/>
    <path d="M-6-24-8-4M6-24 8-9" stroke="#2a3f66" stroke-width="6" stroke-linecap="round"/><rect x="-10" y="-51" width="20" height="28" rx="7" fill="${J}" stroke="${N}" stroke-width="2.5"/>
    <circle cx="0" cy="-60" r="8" fill="#8a5a3c"/><path d="M-9-61a9 9 0 0 1 18 0z" fill="${R}" stroke="${N}" stroke-width="2"/></g>`;
  const cote = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${-k} ${k})"><path d="M-30 0V-13Q-30-17-24-18L-16-20-8-32H12L22-19Q30-18 30-11V0Z" fill="${c}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M-11-20-5-28H1V-20ZM5-28H10L17-20H5Z" fill="#d9f0fa"/><circle cx="-17" cy="0" r="7" fill="${N}"/><circle cx="17" cy="0" r="7" fill="${N}"/><path d="M-46-18H-37M-50-9H-37" stroke="${W}" stroke-width="3" stroke-linecap="round"/></g>`;
  const agent = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-6-26V0M6-26V0" stroke="#22335a" stroke-width="9"/><path d="M12-56 21-84" stroke="#22335a" stroke-width="8" stroke-linecap="round"/><circle cx="22" cy="-88" r="6" fill="${W}" stroke="${N}" stroke-width="2"/>
    <path d="M-13-55-20-32" stroke="#22335a" stroke-width="8" stroke-linecap="round"/><rect x="-14" y="-60" width="28" height="36" rx="6" fill="#d8f21f" stroke="${N}" stroke-width="2.5"/><path d="M-13-43H13" stroke="${W}" stroke-width="5"/>
    <circle cx="0" cy="-70" r="9" fill="#a06a45"/><path d="M-11-73Q0-86 11-73Z" fill="#22335a"/></g>`;
  function feu(etat, x, y, k = 1) {
    const on = { rouge: 0, jaune: 1, clignotant: 1, vert: 2 }[etat];
    const c = ['#ff3b3b', '#ffc91f', '#35e07a'], o = ['#5b1f22', '#5a4a17', '#1c4a31'];
    return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-13" y="0" width="26" height="70" rx="9" fill="${N}" stroke="${W}" stroke-width="2"/>` +
      [0, 1, 2].map((i) => `<circle cx="0" cy="${14 + i * 21}" r="8.5" fill="${i === on ? c[i] : o[i]}" class="${i === on && etat === 'clignotant' ? 'clignote' : ''}"/>`).join('') +
      (etat === 'clignotant' ? `<path d="M-17 29-24 25M-17 35H-25M-17 41-24 45M17 29 24 25M17 35H25M17 41 24 45" stroke="${J}" stroke-width="3" stroke-linecap="round"/>` : '') + '</g>';
  }
  const balise = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-9" y="-62" width="18" height="62" rx="6" fill="${W}" stroke="${N}" stroke-width="2.5"/><rect x="-9" y="-50" width="18" height="13" fill="${R}"/></g>`;
  const arbre = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="-14" width="8" height="16" fill="#8a5a3c"/><circle cx="0" cy="-28" r="19" fill="#2f9e58" stroke="${N}" stroke-width="2.5"/></g>`;
  const maison = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-20" y="-28" width="40" height="28" fill="${W}" stroke="${N}" stroke-width="3"/><path d="M-26-27 0-50 26-27Z" fill="${c}" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><rect x="-6" y="-15" width="12" height="15" fill="${c}"/></g>`;

  function scene(o = {}, alt = '') {
    let s = `<rect width="360" height="220" fill="#a9defa"/><circle cx="52" cy="36" r="17" fill="${J}"/><path d="M92 47q6-15 21-10 8-13 22-2 16-1 13 12z" fill="${W}"/>
      <rect y="93" width="360" height="127" fill="#7fc97a"/><path d="M0 95Q50 72 105 95ZM235 95Q300 66 360 95Z" fill="#5fb565"/>`;
    s += maison(34, 116, 0.7, '#e8743b') + arbre(82, 113, 0.55) + (o.devant ? '' : arbre(226, 108, 0.42));
    s += `<path d="M171 95H189L324 220H-80Z" fill="#59636f"/>` + bande(-0.97, 0, 1, 3) + bande(0.97, 0, 1, 3) + marquage(o.ligne || 'discontinue');
    if (o.intersection) s += `<path d="M0 121H360V147H0Z" fill="#59636f"/>`;
    if (o.balise) s += balise(290, 172, 0.75) + balise(24, 172, 0.75) + balise(236, 120, 0.42);
    if (o.adroite) s += cote(302, 141, '#e8743b', 0.95);
    if (o.devant === 'tracteur') s += tracteur(204, 158, 0.95);
    if (o.devant === 'velo') s += velo(222, 160, 0.95);
    if (o.agent) s += agent(178, 150, 0.95);
    const poteau = (x, y) => `<path d="M${x} ${y}V178" stroke="#8c96a3" stroke-width="5"/>`;
    if (o.feu) s += poteau(o.panneau ? 268 : 312, 110) + feu(o.feu, o.panneau ? 268 : 312, 40);
    if (o.panneau) {
      const t = 66, x = 284, y = 26;
      s += poteau(x + t / 2, y + t - 6) + signe(o.panneau, x, y, t);
      if (o.panonceau) s += panonceau(o.panonceau, x - 3, y + t + 4, 72);
    }
    if (o.directions) {
      s += poteau(292, 40);
      o.directions.forEach((d, i) => (s += direction(d[0], d[1], 232, 26 + i * 44, 118, d[2])));
    }
    if (o.cartouche) s += poteau(292, 60) + cartouche(o.cartouche, 236, 24, 112);
    if (o.travaux) s += signe('travaux', 222, 118, 38) + `<g stroke="${N}" stroke-width="1.5">${[[262, 163], [282, 183]].map(([a, b]) => `<path d="M${a} ${b}l7-22 7 22z" fill="#f0702a"/>`).join('')}</g>`;
    return `<svg class="scene" viewBox="0 0 360 220" role="img" aria-label="${alt}">${s}</svg>`;
  }

  // ---------- Mascotte : Pistache, petite voiture ronde ----------
  function mascotte(humeur = 'contente', classe = '') {
    const bouche = { contente: '<path d="M46 77Q60 90 74 77" fill="none"/>', surprise: '<ellipse cx="60" cy="81" rx="6" ry="7" fill="#1b2a41"/>', inquiete: '<path d="M48 84Q54 76 60 82T73 80" fill="none"/>' }[humeur];
    const o = humeur === 'surprise' ? 14 : 12;
    const p = { contente: [0, 0], surprise: [0, -1], inquiete: [3, 4] }[humeur];
    const sourcils = humeur === 'inquiete' ? '<path d="M24 42 40 36M96 42 80 36" fill="none"/>' : humeur === 'surprise' ? '<path d="M26 34Q34 28 42 34M78 34Q86 28 94 34" fill="none"/>' : '';
    return `<svg class="mascotte ${humeur} ${classe}" viewBox="0 0 120 112" aria-hidden="true"><g stroke="${N}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <rect x="16" y="86" width="20" height="22" rx="7" fill="${N}"/><rect x="84" y="86" width="20" height="22" rx="7" fill="${N}"/>
      <path d="M28 46Q32 12 60 12T92 46Z" fill="${J}"/><path d="M37 42Q40 21 60 21T83 42Z" fill="#d9f0fa"/>
      <path d="M8 74Q8 42 40 42H80Q112 42 112 74V86Q112 97 101 97H19Q8 97 8 86Z" fill="${J}"/>
      <circle cx="34" cy="60" r="${o}" fill="${W}"/><circle cx="86" cy="60" r="${o}" fill="${W}"/>
      <circle cx="${35 + p[0]}" cy="${61 + p[1]}" r="4.5" fill="${N}"/><circle cx="${85 + p[0]}" cy="${61 + p[1]}" r="4.5" fill="${N}"/>
      ${bouche}${sourcils}</g><circle cx="20" cy="80" r="5" fill="#ff9b7a"/><circle cx="100" cy="80" r="5" fill="#ff9b7a"/></svg>`;
  }

  // Bacs de tri : la forme seule, sans mot
  const silhouettes = {
    danger: `<path d="M50 12 92 84H8Z" fill="${W}" stroke="${R}" stroke-width="10" stroke-linejoin="round"/>`,
    interdiction: `<circle cx="50" cy="50" r="39" fill="${W}" stroke="${R}" stroke-width="11"/>`,
    obligation: `<circle cx="50" cy="50" r="43" fill="${B}"/>`,
    indication: `<rect x="9" y="9" width="82" height="82" rx="8" fill="${B}"/>`
  };
  const silhouette = (f) => `<svg class="silhouette" viewBox="0 0 100 100" aria-hidden="true">${silhouettes[f]}</svg>`;

  const grandPanneau = (id, p) =>
    `<svg class="grand" viewBox="0 0 120 ${p ? 158 : 116}" role="img" aria-label="${PANNEAUX[id].nom}${p ? ', panonceau ' + p.texte : ''}">${signe(id, 10, 8, 100)}${p ? panonceau(p, 16, 112, 88) : ''}</svg>`;
  const grandFeu = (e) => `<svg class="grand" viewBox="0 0 120 116" role="img" aria-label="Feu ${e === 'clignotant' ? 'jaune clignotant' : e}">${feu(e, 60, 4, 1.5)}</svg>`;
  const grandeDirection = (c, ville, cart) => `<svg class="grand large" viewBox="0 0 240 130" role="img" aria-label="Panneau de direction ${c}">${direction(c, ville, 20, 52, 200)}${cart ? cartouche(cart, 86, 10, 68) : ''}</svg>`;

  JEU.dessins = { PANNEAUX, panneau, scene, mascotte, silhouette, grandPanneau, grandFeu, grandeDirection, maison, arbre };
})();
