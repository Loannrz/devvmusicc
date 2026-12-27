# Ce qu’il faut remplacer

Les images, les vidéos, le son et le press kit du site sont provisoires. Pour en remplacer un :

1. Prépare ton fichier avec **exactement le même nom**, sans majuscule ni accent.
2. Dépose-le dans le dossier indiqué, à la place de l’ancien.
3. Recharge la page (pour voir le site sur ton ordinateur : `npm run dev` dans le dossier). Il n’y a pas de code à toucher. Si le site est déjà en ligne, il faut aussi le republier.

Chaque vidéo va avec une photo du même nom en `.jpg`. Cette photo s’affiche pendant que la vidéo charge. Prends **la toute première image de la vidéo**, aux mêmes dimensions : le passage de l’une à l’autre sera invisible. Remplace toujours les deux ensemble.

## 1. La vidéo d’accueil

Dossier : `public/media/accueil`

Elle apparaît en plein écran sur l’accueil, puis assombrie derrière DATES, TALENT et CONTACT. On la voit aussi dans VILLES tant qu’aucune ville n’est choisie.

| Fichier | Pour quel écran | Ce qu’il faut montrer | Sens | Dimensions | Durée | Poids maximum |
|---|---|---|---|---|---|---|
| `accueil-horizontal.mp4` | Ordinateur | DEVV aux platines, avec la foule. Le meilleur plan que tu as. | Horizontal | 1920 × 1080 | 10 à 20 s | 6 Mo |
| `accueil-horizontal.jpg` | Ordinateur | Première image de cette vidéo | Horizontal | 1920 × 1080 | | 300 Ko |
| `accueil-vertical.mp4` | Téléphone | La même scène, filmée ou recadrée en vertical | Vertical | 1080 × 1920 | 10 à 20 s | 6 Mo |
| `accueil-vertical.jpg` | Téléphone | Première image de cette vidéo | Vertical | 1080 × 1920 | | 300 Ko |

## 2. Les vidéos des villes

Dossier : `public/media/villes`

Chaque vidéo apparaît en fond de la page VILLES, quand on passe la souris sur le nom de la ville (ordinateur) ou quand on le touche (téléphone).

| Fichiers | Ville | Ce qu’il faut montrer | Sens | Dimensions | Durée | Poids maximum |
|---|---|---|---|---|---|---|
| `paris.mp4` et `paris.jpg` | Paris | DEVV en train de jouer à Paris | Horizontal | 1600 × 900 | 5 à 10 s | 2,5 Mo et 250 Ko |
| `marseille.mp4` et `marseille.jpg` | Marseille | DEVV en train de jouer à Marseille | Horizontal | 1600 × 900 | 5 à 10 s | 2,5 Mo et 250 Ko |
| `bruxelles.mp4` et `bruxelles.jpg` | Bruxelles | DEVV en train de jouer à Bruxelles | Horizontal | 1600 × 900 | 5 à 10 s | 2,5 Mo et 250 Ko |
| `lyon.mp4` et `lyon.jpg` | Lyon | DEVV en train de jouer à Lyon | Horizontal | 1600 × 900 | 5 à 10 s | 2,5 Mo et 250 Ko |
| `geneve.mp4` et `geneve.jpg` | Genève | DEVV en train de jouer à Genève | Horizontal | 1600 × 900 | 5 à 10 s | 2,5 Mo et 250 Ko |
| `barcelone.mp4` et `barcelone.jpg` | Barcelone | DEVV en train de jouer à Barcelone | Horizontal | 1600 × 900 | 5 à 10 s | 2,5 Mo et 250 Ko |

- **Garde le sujet au centre.** Sur téléphone, on ne voit que le milieu de l’image.
- **Sur ordinateur, les noms sont écrits à gauche.** Le centre et la droite de l’image restent les plus visibles.
- **Ces six villes sont des exemples.** Garde seulement celles où DEVV a vraiment joué. Pour en retirer une, supprime ses dates dans `src/contenu.js`.

**Ajouter une ville :** ajoute la date dans `src/contenu.js`, puis dépose la vidéo et la photo. La ville apparaît dans VILLES le lendemain de la date, à 6 h. Les deux fichiers portent le nom de la ville en minuscules, sans accent, avec des tirets à la place des espaces : `saint-etienne.mp4` et `saint-etienne.jpg`. Sans vidéo ni photo, la ville garde la vidéo d’accueil en fond.

## 3. Le son

Dossier : `public/media/son`

| Fichier | Où on l’entend | Ce qu’il faut mettre | Durée | Poids maximum |
|---|---|---|---|---|
| `extrait-set.m4a` | Partout, dès qu’on clique sur l’accueil ou sur « Activer le son » | Un extrait d’un vrai set de DEVV, qui se répète. Fais-le commencer et finir pile au début d’une mesure, pour que la reprise soit propre. | 1 à 2 min | 3 Mo |

Le fichier doit être un vrai `.m4a` (AAC, 160 à 192 kbit/s). Renommer un `.mp3` ne suffit pas, il faut le convertir. Vérifie aussi que tu as le droit d’utiliser les morceaux de l’extrait.

## 4. Le press kit

Dossier : `public/presse`

| Fichier | Où il apparaît | Ce qu’il faut mettre | Format | Poids conseillé |
|---|---|---|---|---|
| `devv-musicc-press-kit.pdf` | Page CONTACT, « Télécharger le press kit » | Biographie, photos, liens, contact booking, fiche technique | PDF | Moins de 10 Mo |

## L’icône de l’onglet

`public/favicon.svg` est un simple « D » blanc sur fond noir. Remplace-le par le logo de DEVV si tu en as un : carré, au format SVG, même nom.

## 5. Les textes, dates, artistes et liens

Tout est dans `src/contenu.js`, avec les explications en français. À remplacer :

- [ ] l’e-mail `booking@exemple.fr`
- [ ] les liens des réseaux
- [ ] les dates : remplace les exemples par les vraies, puis supprime `exemple: true`
- [ ] les artistes : remplace les exemples par les vrais, puis supprime `exemple: true`
- [ ] à la toute fin, remplace `provisoire: true` par `provisoire: false`, puis republie le site, pour que Google puisse l’afficher

## Conseils pour toutes les vidéos

- Format `.mp4` (H.264), 25 ou 30 images par seconde. Retire la piste son : le son du site est à part.
- Choisis des plans sombres ou contrastés. Le menu est blanc et posé sur l’image.
- Évite les lumières qui clignotent très vite : plus de 3 flashs par seconde peuvent déclencher une crise d’épilepsie.
- Choisis un début et une fin qui se ressemblent, car la vidéo tourne en boucle.
- Si un fichier est trop lourd, donne-moi l’original et je le compresse.

## D’où viennent les médias provisoires

Les vidéos viennent de Mixkit. Le 27 décembre 2026, la page de chaque clip affichait la licence « Stock Video Free License » : usage commercial autorisé, sans obligation de citer l’auteur. Détail : https://mixkit.co/license/#videoFree

| Utilisé pour | Clip |
|---|---|
| Accueil | https://mixkit.co/free-stock-video/stage-of-an-electronic-music-festival-4188/ |
| Paris | https://mixkit.co/free-stock-video/girl-dancing-at-a-nightclub-350/ |
| Marseille | https://mixkit.co/free-stock-video/dj-turntable-830/ |
| Bruxelles | https://mixkit.co/free-stock-video/two-djs-mixing-music-at-a-nightclub-834/ |
| Lyon | https://mixkit.co/free-stock-video/couple-dancing-together-at-a-nightclub-337/ |
| Genève | https://mixkit.co/free-stock-video/dj-playing-music-on-stage-4026/ |
| Barcelone | https://mixkit.co/free-stock-video/dj-at-a-nightclub-mixing-music-832/ |

Ces clips ne montrent pas DEVV et n’ont pas été filmés dans ces villes. La boucle sonore a été créée pour ce site.
