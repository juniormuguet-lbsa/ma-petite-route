// Sauvegarde dans le navigateur, sons et petits outils.
(function () {
  const JEU = window.JEU;
  const CLE = 'code-route-v1';
  const vide = () => ({ version: 1, reglages: { son: true, anim: true }, modules: {}, garage: {} });
  let etat = vide();
  const valide = (d) => d && d.version === 1 && d.reglages && typeof d.modules === 'object' && typeof d.garage === 'object';
  try { const d = JSON.parse(localStorage.getItem(CLE)); if (valide(d)) etat = d; } catch (e) { /* mémoire indisponible : on joue sans */ }

  JEU.sauvegarde = {
    get etat() { return etat; },
    module(id) { return (etat.modules[id] = etat.modules[id] || { etapes: {}, record: 0 }); },
    ecrire() { try { localStorage.setItem(CLE, JSON.stringify(etat)); return true; } catch (e) { return false; } },
    rater(id) {
      const demain = new Date(); demain.setDate(demain.getDate() + 1);
      etat.garage[id] = { suite: 0, retour: demain.toLocaleDateString('sv-SE') }; this.ecrire();
    },
    exporter() { return JSON.stringify(etat, null, 2); },
    importer(texte) { let d; try { d = JSON.parse(texte); } catch (e) { return false; } if (!valide(d)) return false; etat = d; this.ecrire(); return true; },
    effacer() { etat = vide(); this.ecrire(); }
  };
  JEU.medailles = (score) => (score >= 10 ? 3 : score >= 9 ? 2 : score >= 8 ? 1 : 0);

  JEU.melange = (liste) => { const l = liste.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  JEU.animer = () => etat.reglages.anim && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  let audio;
  const NOTES = { bon: [[660, 0], [880, 0.09]], rate: [[300, 0], [230, 0.12]], clic: [[520, 0]], bravo: [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33]] };
  JEU.son = (nom) => {
    if (!etat.reglages.son) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      NOTES[nom].forEach(([f, d]) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { /* pas de son : le jeu continue */ }
  };
  JEU.confettis = () => {
    if (!JEU.animer()) return;
    const z = document.createElement('div'); z.className = 'confettis'; z.setAttribute('aria-hidden', 'true');
    const c = ['#d7262e', '#1f5fbf', '#ffc91f', '#1f8a4c', '#ffffff'];
    z.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 5]};animation-delay:${Math.random() * 0.7}s;border-radius:${i % 2 ? '50%' : '2px'}"></i>`).join('');
    document.body.append(z); setTimeout(() => z.remove(), 3400);
  };
})();
