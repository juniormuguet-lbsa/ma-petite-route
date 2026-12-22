// Les 10 quartiers de la carte.
window.JEU = window.JEU || {};
JEU.quartiers = [
  { n: 1, nom: 'Circulation', couleur: '#d7262e', modules: [['signalisation', 'Signalisation'], [null, 'Intersections'], [null, 'Circuler'], [null, 'Vitesse'], [null, 'Croiser et dépasser'], [null, 'S’arrêter et stationner']] },
  { n: 2, nom: 'Conducteur', couleur: '#1f5fbf' },
  { n: 3, nom: 'Route', couleur: '#f0702a' },
  { n: 4, nom: 'Autres usagers', couleur: '#1f8a4c' },
  { n: 5, nom: 'Notions diverses', couleur: '#8a4fbf' },
  { n: 6, nom: 'Premiers secours', couleur: '#d7262e' },
  { n: 7, nom: 'Prendre et quitter', couleur: '#1f5fbf' },
  { n: 8, nom: 'Mécanique', couleur: '#59636f' },
  { n: 9, nom: 'Sécurité', couleur: '#f0702a' },
  { n: 10, nom: 'Environnement', couleur: '#1f8a4c' }
];
