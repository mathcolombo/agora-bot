// Escolhe as cores da citação a partir do retrato.

const FAIXAS_DE_MATIZ = 24;

/** Fundo em "r, g, b" (para usar em rgba()) e assinatura em CSS. */
export const PALETA_NEUTRA = { fundo: '12, 12, 14', autor: '#b9b2a3' };

/**
 * Encontra o matiz dominante e o usa em tons que mantêm a frase legível: fundo
 * bem escuro, assinatura clara. Retratos sem cor ficam com a paleta neutra.
 * @param {Uint8ClampedArray} pixels RGBA, como em getImageData().data.
 */
export function extrairPaleta(pixels) {
  const faixas = Array.from({ length: FAIXAS_DE_MATIZ }, () => ({ peso: 0, r: 0, g: 0, b: 0 }));
  let croma = 0;

  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = pixels.subarray(i, i + 3);
    // Quanto mais viva a cor, mais ela conta: cinzas quase não influenciam.
    const peso = Math.max(r, g, b) - Math.min(r, g, b);
    if (!peso) continue;
    const faixa = faixas[Math.floor(calcularMatiz(r, g, b) / (360 / FAIXAS_DE_MATIZ))];
    faixa.peso += peso;
    faixa.r += r * peso;
    faixa.g += g * peso;
    faixa.b += b * peso;
    croma += peso;
  }

  const cromaMedio = croma / (pixels.length / 4);
  if (cromaMedio < 6) return PALETA_NEUTRA;

  const { r, g, b } = faixas.reduce((maior, faixa) => (faixa.peso > maior.peso ? faixa : maior));
  const matiz = calcularMatiz(r, g, b);
  // Retratos mais coloridos tingem mais o fundo.
  const saturacao = Math.min(0.2 + cromaMedio / 200, 0.55);

  return {
    fundo: hslParaRgb(matiz, saturacao, 0.11).join(', '),
    autor: `rgb(${hslParaRgb(matiz, saturacao, 0.74).join(', ')})`,
  };
}

/** Matiz de 0 a 360 (exclusivo). Só depende da proporção entre os canais. */
function calcularMatiz(r, g, b) {
  const maximo = Math.max(r, g, b);
  const amplitude = maximo - Math.min(r, g, b);
  if (!amplitude) return 0;
  let setor;
  if (maximo === r) setor = (g - b) / amplitude;
  else if (maximo === g) setor = (b - r) / amplitude + 2;
  else setor = (r - g) / amplitude + 4;
  return ((setor + 6) % 6) * 60;
}

function hslParaRgb(matiz, saturacao, luz) {
  const amplitude = saturacao * Math.min(luz, 1 - luz);
  const canal = (n) => {
    const k = (n + matiz / 30) % 12;
    return Math.round(255 * (luz - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [canal(0), canal(8), canal(4)];
}
