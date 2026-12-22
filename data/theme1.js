// Thème 1 : Circulation. Contenu seulement, aucun code du moteur ici.
(function () {
  const JEU = (window.JEU = window.JEU || {});
  const CR = 'Code de la route, article ';
  const AR = 'Arrêté du 24 novembre 1967 (signalisation), article ';

  JEU.scenes = Object.assign(JEU.scenes || {}, {
    'stationnement-interdit': [{ panneau: 'stationnement', ligne: 'discontinue' }, 'Panneau rond bleu à bord rouge, avec une seule barre rouge'],
    'limite-50': [{ panneau: 'limite50' }, 'Panneau rond à bord rouge marqué 50, plus loin sur la route'],
    'virage-dans-800': [{ panneau: 'virage', panonceau: { texte: '800 m' } }, 'Triangle annonçant un virage, avec un panonceau 800 m sans flèches'],
    'dos-sur-800': [{ panneau: 'dos', panonceau: { texte: '800 m', etendue: true } }, 'Triangle annonçant des ralentisseurs, avec un panonceau 800 m entre deux flèches verticales'],
    'agent-feu-vert': [{ agent: true, feu: 'vert', intersection: true }, 'Feu vert à droite, agent au milieu du carrefour qui lève le bras'],
    'jaune-fixe': [{ feu: 'jaune', intersection: true }, 'Feu jaune fixe au carrefour'],
    'clignotant-cedez': [{ feu: 'clignotant', panneau: 'cedez', intersection: true }, 'Feu jaune clignotant et panneau cédez le passage'],
    'fleche-priorite': [{ panneau: 'fleche', intersection: true }, 'Triangle à bord rouge avec une flèche barrée, avant une intersection'],
    'rabattement': [{ ligne: 'rabattement' }, 'Flèches courbées au sol, vers la droite, puis une ligne continue au loin'],
    'tracteur-ligne-continue': [{ devant: 'tracteur', ligne: 'continue' }, 'Tracteur devant toi, ligne continue au centre'],
    'velo-ligne-continue': [{ devant: 'velo', ligne: 'continue' }, 'Cycliste devant toi, ligne continue au centre'],
    'mixte-tirets': [{ devant: 'tracteur', ligne: 'tiretsPres' }, 'Tracteur devant toi, deux lignes au centre : les tirets sont de ton côté'],
    'balise-intersection': [{ balise: true, intersection: true }, 'Balises blanches à bande rouge autour de l’intersection'],
    'deviation': [{ directions: [['vert', 'LYON', true], ['jaune', 'LYON']], travaux: true }, 'Panneau vert Lyon vers la gauche, panneau jaune Lyon vers la droite, zone de travaux'],
    'cartouche-d': [{ cartouche: 'D 42' }, 'Cartouche jaune marqué D 42']
  });

  const q = (n, scene, question, reponses, aRetenir, source, surLaRoute, piege) => ({
    id: 'signalisation-' + String(n).padStart(3, '0'), theme: 1, module: 'signalisation', scene, question,
    reponses: reponses.map(([texte, juste, pourquoi]) => ({ texte, juste, pourquoi })), aRetenir, source, surLaRoute, piege: piege || null
  });

  const questions = [
    q(1, 'stationnement-interdit', 'Tu veux déposer un ami devant ce panneau. Tu restes au volant et tu repars aussitôt. Est-ce permis ?', [
      ['Oui, c’est un simple arrêt', true, 'Une seule barre interdit le stationnement. Déposer quelqu’un en restant au volant est un arrêt.'],
      ['Non, toute immobilisation est interdite', false, 'Il faudrait une croix rouge. Ici, il n’y a qu’une barre.']
    ], 'Une barre : je ne stationne pas. Une croix : je ne m’arrête même pas.', CR + 'R110-2 ; arrêté du 24 novembre 1967, article 4', 'Ton ami descend en dix secondes et tu repars : rien d’interdit.', 'Confondre arrêt et stationnement'),
    q(2, 'limite-50', 'À partir d’où dois-tu rouler à 50 km/h maximum ?', [
      ['Dès que je vois le panneau', false, 'L’interdiction ne commence pas encore. Mais lève déjà le pied, pour être à 50 au panneau.'],
      ['Au niveau du panneau', true, 'Un panneau d’interdiction marque la limite où la règle commence.'],
      ['50 mètres après le panneau', false, 'Le 50 est une vitesse, pas une distance.']
    ], 'Interdiction : la règle commence au panneau.', AR + '4', 'Au pied du panneau, tu dois déjà être à 50. Trop tard pour commencer à freiner.'),
    q(3, 'virage-dans-800', 'Que t’annonce cet ensemble ?', [
      ['Un virage à droite dans 800 m', true, 'Sans flèches, le panonceau donne la distance jusqu’au danger.'],
      ['Des virages pendant 800 m', false, 'Il faudrait deux flèches verticales autour du chiffre.'],
      ['Un virage de 800 m de long', false, 'Le chiffre seul mesure la distance à parcourir avant le virage.']
    ], 'Chiffre seul : dans 800 m.', AR + '2-1 (panonceau M1)', 'Tu relâches ta vigilance trop tôt ? Le virage t’attend 800 m plus loin.'),
    q(4, 'dos-sur-800', 'Que t’annonce cet ensemble, avec ses deux flèches ?', [
      ['Un ralentisseur dans 800 m', false, 'Ce serait vrai avec le chiffre seul, sans flèches.'],
      ['Des ralentisseurs sur 800 m', true, 'Les deux flèches donnent la longueur de la zone.']
    ], 'Chiffre entre deux flèches : sur 800 m.', AR + '2-1 (panonceau M2)', 'Tu accélères après la première bosse ? La deuxième fait sauter les courses dans le coffre.', 'Confondre « dans 800 m » et « sur 800 m »'),
    q(5, 'agent-feu-vert', 'Le feu est vert, mais l’agent te fait signe de t’arrêter. Que fais-tu ?', [
      ['Je passe, le feu est vert', false, 'Les ordres de l’agent passent avant les feux.'],
      ['Je m’arrête', true, 'L’agent commande avant les feux, les panneaux et la priorité à droite.'],
      ['Je ralentis et je passe', false, 'Son signe est un ordre, pas un conseil.']
    ], 'L’agent parle, le feu se tait.', CR + 'R411-28', 'L’agent a peut-être ouvert la voie à une ambulance que tu ne vois pas encore.', 'Obéir au feu alors qu’un agent est là'),
    q(6, 'jaune-fixe', 'Le feu passe au jaune fixe. Tu as la place de t’arrêter en sécurité. Que fais-tu ?', [
      ['J’accélère pour passer avant le rouge', false, 'Le jaune fixe demande l’arrêt. Accélérer rend le choc plus grave.'],
      ['Je m’arrête', true, 'C’est la règle, sauf si tu ne peux plus t’arrêter en sécurité.'],
      ['Je passe avec prudence', false, 'Ça, c’est le jaune clignotant.']
    ], 'Fixe, je me fige. Clignotant, je me méfie.', CR + 'R412-31', 'Pendant que tu accélères, un piéton croit que tu vas t’arrêter.', 'Croire que jaune veut dire « dépêche-toi »'),
    q(7, 'clignotant-cedez', 'Le feu est jaune clignotant, avec ce panneau. Que fais-tu ?', [
      ['Je peux passer, avec prudence', true, 'Le jaune clignotant autorise le passage et signale un danger.'],
      ['Je cède le passage aux autres routes', true, 'Le feu clignotant ne donne pas la priorité : le panneau s’applique.'],
      ['Je m’arrête comme au rouge', false, 'L’arrêt n’est pas obligatoire si personne n’arrive.'],
      ['Je suis prioritaire grâce au feu', false, 'Seul le panneau règle la priorité ici, et il te demande de céder.']
    ], 'Clignotant : je passe, mais je respecte les priorités.', CR + 'R412-32 et R415-7', 'Tu fonces en te croyant prioritaire : une voiture arrive sur l’autre route.', 'Prendre le clignotant pour un feu vert'),
    q(8, 'fleche-priorite', 'Pour quelles intersections ce panneau te donne-t-il la priorité ?', [
      ['Seulement la prochaine', true, 'La flèche annonce une seule intersection, où les autres te cèdent le passage.'],
      ['Toutes, jusqu’à la fin de la route', false, 'Ça, c’est le losange jaune.'],
      ['Aucune, c’est juste un danger', false, 'C’est un triangle, mais les autres doivent te céder le passage.']
    ], 'La flèche : une fois. Le losange : tout le long.', AR + '3-1 (panneaux AB2 et AB6)', 'Au carrefour suivant, tu te crois encore prioritaire. L’autre conducteur aussi.', 'Croire que la flèche vaut pour toute la route'),
    q(9, 'rabattement', 'Tu es en train de dépasser et tu vois ces flèches au sol. Que fais-tu ?', [
      ['Je me rabats à droite', true, 'Les flèches demandent de rejoindre la voie qu’elles montrent.'],
      ['Je commence un autre dépassement', false, 'Une ligne continue arrive : tu serais coincé à gauche.'],
      ['Je tourne à droite au carrefour', false, 'Ces flèches courbées parlent de ta voie, pas d’une direction.']
    ], 'Flèches courbées : ligne continue bientôt, je me rabats.', AR + '8', 'La ligne devient continue et une voiture sort du virage en face.', 'Prendre ces flèches pour une direction'),
    q(10, 'mixte-tirets', 'Tu veux dépasser le tracteur. Les tirets sont de ton côté. Que dit la règle ?', [
      ['Je peux passer si c’est sans danger', true, 'La ligne la plus proche de toi est discontinue au début de la manœuvre.'],
      ['Je dois finir avant la fin des tirets', true, 'La manœuvre doit être terminée avant la fin de la ligne discontinue.'],
      ['C’est interdit, il y a une ligne continue', false, 'La ligne continue est pour ceux d’en face.']
    ], 'Je regarde le trait le plus proche de moi.', CR + 'R412-20', 'Tu passes, mais les tirets s’arrêtent : tu devais déjà être rabattu.', 'Regarder la mauvaise ligne'),
    q(11, 'velo-ligne-continue', 'Hors agglomération, un cycliste roule devant toi. La voie est libre en face. Que peux-tu faire ?', [
      ['Chevaucher la ligne pour le dépasser', true, 'C’est l’exception prévue pour dépasser un cycle.'],
      ['Laisser au moins 1,50 m entre lui et moi', true, 'C’est l’écart minimal hors agglomération. En agglomération, 1 m.'],
      ['Passer entièrement de l’autre côté', false, 'Chevaucher, oui. Franchir complètement la ligne, non.'],
      ['Le frôler en restant dans ma voie', false, 'Trop près : un simple écart du cycliste et c’est l’accident.']
    ], 'Vélo : je peux chevaucher, jamais franchir.', CR + 'R412-19 et R414-4', 'Un coup de vent pousse le cycliste. Tes 1,50 m viennent de le sauver.', 'Confondre chevaucher et franchir'),
    q(12, 'tracteur-ligne-continue', 'Un tracteur roule à 25 km/h devant toi. Peux-tu le dépasser ?', [
      ['Oui, en chevauchant la ligne', false, 'L’exception vise les vélos, pas les tracteurs.'],
      ['Oui, si personne n’arrive en face', false, 'La ligne l’interdit, même si la route est vide.'],
      ['Non, je reste derrière', true, 'On ne franchit pas une ligne continue pour un tracteur.']
    ], 'Ligne continue : je reste derrière, même si c’est lent.', CR + 'R412-19', 'Tu doubles sans visibilité. En face, une voiture sort du virage.', 'Confondre vélo et véhicule lent'),
    q(13, 'balise-intersection', 'Tu vois ces balises, et aucun autre panneau. Qu’est-ce que cela veut dire ?', [
      ['Il y a une intersection ici', true, 'La balise montre l’emplacement de l’intersection.'],
      ['Je suis prioritaire', false, 'La balise ne règle jamais la priorité.'],
      ['Je cède le passage à droite', true, 'Sans signalisation de priorité, la priorité à droite s’applique.']
    ], 'La balise montre le carrefour, elle ne donne pas la priorité.', AR + '6-1 ; ' + CR + 'R415-5', 'Une voiture sort de la droite, sûre de son droit. Elle a raison.', 'Croire que la balise donne la priorité'),
    q(14, 'deviation', 'Tu vas à Lyon. Des travaux ont commencé. Quel panneau suis-tu ?', [
      ['Le vert, il est toujours là', false, 'Il montre l’itinéraire habituel, modifié pendant les travaux.'],
      ['Le jaune', true, 'Le jaune indique une direction temporaire, pour les travaux ou le trafic.'],
      ['N’importe lequel', false, 'La route habituelle peut être coupée.']
    ], 'Jaune : c’est temporaire, et c’est lui que je suis.', AR + '5-2 et 9', 'Tu suis le vert et tu finis devant une pelleteuse, demi-tour obligatoire.', 'Suivre l’habitude plutôt que le temporaire'),
    q(15, 'cartouche-d', 'Sur quel type de route es-tu ?', [
      ['Une route départementale', true, 'D comme départementale, sur fond jaune.'],
      ['Une route temporaire', false, 'Le jaune est aussi la couleur du temporaire. Ici, la lettre D décide.'],
      ['Une autoroute', false, 'Une autoroute porte la lettre A, sur fond rouge.']
    ], 'La lettre décide : A, N, D, M, C ou E.', AR + '5-7 (cartouches E40)', 'Tu cherches une déviation qui n’existe pas : tu es juste sur la D 42.')
  ];

  JEU.modules = Object.assign(JEU.modules || {}, {
    signalisation: {
      titre: 'Signalisation', theme: 1, questions,
      decouvrir: { consigne: 'Glisse chaque panneau vers sa forme.', panneaux: ['virage', 'limite50', 'droiteOblig', 'parking', 'dos', 'mini30', 'depasser', 'sensUnique'] },
      familles: { danger: 'Danger', interdiction: 'Interdiction', obligation: 'Obligation', indication: 'Indication' },
      comprendre: [
        { type: 'echelle', titre: 'Qui commande ?', texte: 'Le plus haut commande. Touche-le pour l’enlever et vois qui prend sa place.', astuce: 'Agent, feux, panneaux, puis la droite.', source: CR + 'R411-25, R411-28 et R415-5',
          niveaux: [['agent', 'L’agent', 'L’agent est là : je lui obéis, même si le feu dit autre chose.'], ['feux', 'Les feux', 'Plus d’agent : le feu décide, avant les panneaux de priorité.'], ['panneaux', 'Les panneaux', 'Plus de feu : le panneau décide. Ici, je cède le passage.'], ['droite', 'La priorité à droite', 'Plus rien : je laisse passer celui qui vient de droite.']] },
        { type: 'lignes', titre: 'Je peux passer ?', texte: 'Change le véhicule et la ligne.', astuce: 'Je regarde le trait le plus proche de moi.', source: CR + 'R412-19 et R412-20' },
        { type: 'couleurs', titre: 'La couleur te guide', texte: 'Touche une couleur.', astuce: 'Sur le petit cartouche, la lettre décide.', source: AR + '5-2 et 5-7',
          couleurs: { bleu: ['Bleu : l’autoroute.', 'PARIS', 'A 6', 'A : autoroute, sur fond rouge.'], vert: ['Vert : les grands axes entre villes importantes.', 'LYON', 'N 7', 'N : nationale, sur fond rouge.'], blanc: ['Blanc : les destinations locales.', 'MAIRIE', 'D 42', 'D : départementale, sur fond jaune.'], jaune: ['Jaune : temporaire. Travaux ou déviation.', 'LYON', null, 'Le jaune remplace l’itinéraire habituel.'] } }
      ],
      pieges: [
        { question: 'Lequel te donne la priorité à toutes les intersections ?', a: { panneau: 'fleche' }, b: { panneau: 'prioritaire' }, bon: 'b', explication: 'La flèche vaut pour une seule intersection. Le losange jaune vaut tout le long, jusqu’au losange barré.', source: AR + '3-1' },
        { question: 'Lequel annonce des virages pendant 800 m ?', a: { panneau: 'virage', panonceau: { texte: '800 m', etendue: true } }, b: { panneau: 'virage', panonceau: { texte: '800 m' } }, bon: 'a', explication: 'Avec les flèches : sur 800 m. Sans flèches : dans 800 m.', source: AR + '2-1' },
        { question: 'Où peux-tu t’arrêter pour déposer un ami ?', a: { panneau: 'arretInterdit' }, b: { panneau: 'stationnement' }, bon: 'b', explication: 'Une barre interdit le stationnement. La croix interdit aussi l’arrêt.', source: AR + '4 ; ' + CR + 'R110-2' },
        { question: 'Lequel te demande de t’arrêter ?', a: { feu: 'jaune' }, b: { feu: 'clignotant' }, bon: 'a', explication: 'Fixe, je me fige. Clignotant, je me méfie. Au fixe, je passe seulement si m’arrêter serait dangereux.', source: CR + 'R412-31 et R412-32' },
        { question: 'Qui peux-tu dépasser en chevauchant la ligne ?', a: { scene: 'tracteur-ligne-continue' }, b: { scene: 'velo-ligne-continue' }, bon: 'b', explication: 'L’exception existe pour le vélo, avec assez d’espace. Pas pour un tracteur, même très lent.', source: CR + 'R412-19' }
      ],
      jouer: {
        tri: ['stationnement', 'travaux', 'toutDroit', 'passagePieton', 'pietonDanger', 'mini30', 'limite30', 'impasse', 'sensInterdit', 'feuxDanger', 'gaucheInterdit', 'parking'],
        indices: { danger: 'Triangle à bord rouge : danger.', interdiction: 'Rond à bord rouge : interdiction, même si le fond est bleu.', obligation: 'Rond tout bleu : obligation.', indication: 'Carré : indication.' },
        chefs: { agent: 'L’agent', feux: 'Les feux', panneaux: 'Le panneau', droite: 'La priorité à droite' },
        commande: [
          { scene: { feu: 'vert', panneau: 'cedez', intersection: true }, bon: 'feux', explication: 'Le feu vert passe avant le panneau de priorité.' },
          { scene: { agent: true, panneau: 'stop', intersection: true }, bon: 'agent', explication: 'L’agent passe avant tout le reste.' },
          { scene: { adroite: true, intersection: true }, bon: 'droite', explication: 'Aucun agent, feu ou panneau : priorité à droite.' },
          { scene: { feu: 'clignotant', panneau: 'cedez', intersection: true }, bon: 'panneaux', explication: 'Le jaune clignotant ne règle pas la priorité : le panneau s’en charge.' },
          { scene: { agent: true, feu: 'vert', intersection: true }, bon: 'agent', explication: 'Le feu est vert, mais l’agent commande.' },
          { scene: { balise: true, adroite: true, intersection: true }, bon: 'droite', explication: 'La balise montre l’intersection, sans donner la priorité.' }
        ]
      }
    }
  });
})();
