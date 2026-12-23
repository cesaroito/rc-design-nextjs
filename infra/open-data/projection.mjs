// Projeção equirretangular ajustada à latitude média do país.
// O mapa cabe em um quadrado de 1000 unidades, centrado na origem.
const SIZE = 1000;
const west = -74, east = -34.7, south = -33.8, north = 5.3;
const shrink = Math.cos((((south + north) / 2) * Math.PI) / 180);
const scale = SIZE / Math.max((east - west) * shrink, north - south);

export const project = ([longitude, latitude]) => [
  (longitude - (west + east) / 2) * shrink * scale,
  (latitude - (south + north) / 2) * scale,
];
