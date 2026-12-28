// Fichier fabriqué par la découpe des photos : ne pas modifier à la main.
// Chaque pantin est fait de pièces (public/hub/intro/<pantin>-<pièce>.webp), en parts de sa boîte.
export const pantins = {
  pantin: { ratio: 0.8256, pieces: [
    { nom: "corps", x: 0.3149, y: 0.2915, l: 0.4044 },
    { nom: "bras-g", x: 0.2475, y: 0.3696, l: 0.1368, pivot: [0.3275,0.4139] },
    { nom: "main-g", x: 0.1288, y: 0.5698, l: 0.2455, pivot: [0.3101,0.613], parent: "bras-g" },
    { nom: "bras-d", x: 0.6579, y: 0.3721, l: 0.1308, pivot: [0.7145,0.4157] },
    { nom: "main-d", x: 0.663, y: 0.5756, l: 0.2797, pivot: [0.7261,0.613], parent: "bras-d" },
    { nom: "tete", x: 0.4125, y: 0.1927, l: 0.2455, pivot: [0.5493,0.3062] },
    { nom: "haut", x: 0.4125, y: 0.0174, l: 0.3229, pivot: [0.5616,0.2599], saut: [0.0131,-0.0253], parent: "tete" },
  ] },
  malin: { ratio: 0.6237, pieces: [
    { nom: "corps", x: 0.0129, y: 0.1819, l: 0.9741 },
    { nom: "haut", x: 0.4138, y: 0.0242, l: 0.3865, pivot: [0.5922,0.2433], saut: [0.0156,-0.0227], parent: "corps" },
  ] },
  fier: { ratio: 0.6132, pieces: [
    { nom: "corps", x: 0.0129, y: 0.17, l: 0.9698 },
    { nom: "haut", x: 0.3908, y: 0.0238, l: 0.3966, pivot: [0.6039,0.2062], saut: [0.0128,-0.023], parent: "corps" },
  ] },
  pointe: { ratio: 0.7451, pieces: [
    { nom: "corps", x: 0.0131, y: 0.07, l: 0.9713 },
    { nom: "haut", x: 0.4008, y: 0.0311, l: 0.265, pivot: [0.5336,0.2171], saut: [-0.0142,-0.0205], parent: "corps" },
  ] },
  geant: { ratio: 0.9459, pieces: [
    { nom: "corps", x: 0.2821, y: 0.6498, l: 0.5607 },
    { nom: "haut", x: 0.119, y: 0.0146, l: 0.8643, pivot: [0.7057,0.7625], saut: [-0.0025,-0.0743], parent: "corps" },
  ] },
  assis: { ratio: 0.6466, pieces: [
    { nom: "corps", x: 0.0176, y: 0.1205, l: 0.9631 },
    { nom: "haut", x: 0.2478, y: 0.0159, l: 0.3005, pivot: [0.4108,0.1768], saut: [-0.012,-0.018], parent: "corps" },
  ] },
  foule: { ratio: 0.7025, pieces: [
    { nom: "corps", x: 0.0102, y: 0.0054, l: 0.9796 },
  ] },
};
