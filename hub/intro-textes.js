/* ============================================================================
   L'INTRO QUI TAQUINE DEVV. Tous ses textes se changent ici.

   Elle se joue une seule fois par appareil, avant la page de garde.
   Pour la revoir : ajoute ?intro à l'adresse. Pour l'éviter : ?intro=0.
   ?intro=8 commence à la 8e scène.

   Une scène, dans l'ordre :
     dit     : une ou plusieurs phrases, dites l'une après l'autre
     pantin  : pantin, malin, fier, pointe, geant (la grosse tête), assis, foule
     geste   : repos, coucou, hausse, joie, non, oui
     fond    : soleil, rose, menthe, bleu, rouge
     bouton  : ce qui est écrit sur le bouton. Sans bouton, la suite vient toute seule.
     jeu     : le tour joué une fois les phrases dites (voir JEUX dans intro.js)
     apres   : les phrases utilisées par ce jeu
   ========================================================================== */

export const scenes = [
  /* ---------- Le bonjour ---------- */
  { pantin: "pantin", geste: "coucou", fond: "soleil", dit: [{ fr: "Coucou DEVV !", en: "Hey DEVV!" }] },
  { pantin: "pantin", geste: "coucou", fond: "soleil", dit: [
    { fr: "C’est Loann.", en: "It’s Loann." },
    { fr: "Oui, je parle avec ta tête.", en: "Yes, I’m using your face to talk." },
  ] },
  { pantin: "pantin", geste: "repos", fond: "menthe", dit: [{ fr: "J’espère que tu vas bien.", en: "Hope you’re doing well." }] },
  { pantin: "pantin", geste: "joie", fond: "rose", dit: [
    { fr: "Nous t’avons fait des sites magnifiques.", en: "We made you some gorgeous websites." },
    { fr: "J’espère que ça te plaira.", en: "I hope you’ll like them." },
  ] },
  { pantin: "pantin", geste: "hausse", fond: "menthe", dit: [
    { fr: "Tu nous diras ton préféré, et nous le peaufinerons.", en: "Tell us your favourite and we’ll polish it." },
  ] },
  { pantin: "pointe", geste: "repos", fond: "bleu", dit: [{ fr: "T’es prêt ?", en: "Ready?" }], bouton: { fr: "Go !", en: "Go!" } },

  /* ---------- Et là, ça commence ---------- */
  { pantin: "malin", geste: "oui", fond: "soleil", dit: [{ fr: "Ah non, je rigole.", en: "Nah, just kidding." }], bouton: { fr: "Go maintenant", en: "Go now" } },
  { pantin: "geant", geste: "non", fond: "rouge", dit: [{ fr: "Non.", en: "No." }], bouton: { fr: "Et là ?", en: "How about now?" } },
  { pantin: "pantin", geste: "hausse", fond: "rose", dit: [{ fr: "Et ben non.", en: "Still no." }], bouton: { fr: "Allez, go !", en: "Come on, go!" } },
  { pantin: "pantin", geste: "joie", fond: "menthe", jeu: "chargement",
    dit: [{ fr: "Allez, c’est parti !", en: "Alright, here we go!" }],
    apres: [{ fr: "Non, c’est pas parti.", en: "Nope, not going." }],
    bouton: { fr: "Sérieux ?", en: "Seriously?" } },
  { pantin: "malin", geste: "oui", fond: "bleu", jeu: "fuite",
    dit: [{ fr: "Très sérieux. Attrape le bouton, pour voir.", en: "Dead serious. Catch the button." }],
    bouton: { fr: "Attrape-moi", en: "Catch me" },
    apres: [{ fr: "Raté", en: "Missed" }, { fr: "Trop tard", en: "Too slow" }, { fr: "Presque", en: "Almost" }, { fr: "Bon, ok", en: "Fine, ok" }] },
  { pantin: "fier", geste: "repos", fond: "soleil",
    dit: [{ fr: "Bien joué. Ça sert à rien, mais bien joué.", en: "Nice one. Totally useless, but nice one." }], bouton: { fr: "Bon, on y va ?", en: "Can we go now?" } },
  { pantin: "pantin", geste: "hausse", fond: "rose", jeu: "question",
    dit: [{ fr: "Question piège. Tu veux voir tes sites ?", en: "Trick question. Do you want to see your sites?" }],
    bouton: { fr: "Oui", en: "Yes" },
    apres: [{ fr: "Non", en: "No" }, { fr: "Oui ? Mauvaise réponse.", en: "Yes? Wrong answer." }, { fr: "Non ? Parfait, on reste là.", en: "No? Perfect, we’ll stay here." }] },
  { pantin: "pantin", geste: "joie", fond: "menthe", jeu: "rideau",
    dit: [{ fr: "Bon, d’accord. Tadaaa !", en: "Ok, fine. Tadaaa!" }],
    apres: [{ fr: "Fini. C’était beau, hein ?", en: "All done. Pretty, wasn’t it?" }],
    bouton: { fr: "Rouvre ça !", en: "Open it again!" } },
  { pantin: "assis", geste: "repos", fond: "bleu", jeu: "assis",
    dit: [{ fr: "Attends, je m’assois deux minutes.", en: "Hold on, let me sit down for a minute." }],
    bouton: { fr: "Pousse-toi", en: "Move over" },
    apres: [{ fr: "Hé, doucement !", en: "Hey, easy!" }, { fr: "Je suis bien, là.", en: "I’m comfy here." }] },
  { pantin: "malin", geste: "oui", fond: "soleil", jeu: "compteur",
    dit: [{ fr: "Appuie 10 fois et c’est bon.", en: "Press it 10 times and you’re in." }],
    apres: [{ fr: "Oups, il manquait des zéros.", en: "Oops, I forgot a few zeros." }],
    bouton: { fr: "Tu abuses", en: "You’re pushing it" } },
  { pantin: "fier", geste: "non", fond: "rouge", jeu: "rebours",
    dit: [{ fr: "Un peu. Allez, 3, 2, 1…", en: "A little. Ok, 3, 2, 1…" }],
    apres: [{ fr: "Zéro. Moins un. Moins deux. Moins trois…", en: "Zero. Minus one. Minus two. Minus three…" }],
    bouton: { fr: "Stop !", en: "Stop!" } },
  { pantin: "pantin", geste: "hausse", fond: "menthe", jeu: "minuscule",
    dit: [{ fr: "Ok, j’arrête. Mais le bouton est devenu timide.", en: "Ok, I’ll stop. But the button’s gone shy." }],
    bouton: { fr: "Go", en: "Go" } },
  { pantin: "foule", geste: "non", fond: "rose",
    dit: [{ fr: "On a voté entre nous. C’est non.", en: "We took a vote. It’s a no." }], bouton: { fr: "Pitié", en: "Please" } },
  { pantin: "fier", geste: "repos", fond: "bleu",
    dit: [{ fr: "Bon. Dit comme ça…", en: "Ok. When you put it like that…" }], bouton: { fr: "Donc c’est bon ?", en: "So we’re good?" } },
  { pantin: "pointe", geste: "repos", fond: "menthe",
    dit: [{ fr: "Cette fois, c’est promis.", en: "This time, I promise." }], bouton: { fr: "GO !", en: "GO!" } },
  { pantin: "geant", geste: "non", fond: "rouge", dit: [{ fr: "Non.", en: "No." }] },
  { pantin: "pantin", geste: "coucou", fond: "soleil", jeu: "fin",
    dit: [{ fr: "Allez, si. Choisis bien !", en: "Ok, go. Choose wisely!" }] },
];

export const mots = {
  fr: { titre: "Un mot de Loann pour DEVV", passer: "Passer" },
  en: { titre: "A word from Loann for DEVV", passer: "Skip" },
};
