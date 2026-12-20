// Gera a imagem de citação. Não conhece o Discord: recebe dados, devolve um PNG.
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { extrairPaleta, PALETA_NEUTRA } from './paleta.js';

const LARGURA = 1200;
const ALTURA = 630;
const LARGURA_RETRATO = 540;
const MARGEM = 64;

const FONTE_FRASE = { maxima: 64, minima: 24, entrelinha: 1.32 };
const FONTE_AUTOR = { maxima: 34, minima: 18 };
const ESPACO_AUTOR = 36;

// Texto é cortado por grafema, e não por código: 👍🏽 e 🇧🇷 têm mais de um.
const GRAFEMAS = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' });

// Cada arquivo tem seu próprio nome: são fontes variáveis e, sob o mesmo nome, a
// itálica é usada até quando se pede a normal.
const FAMILIA_FRASE = 'Playfair Display Normal';
const FAMILIA_AUTOR = 'Playfair Display Italica';
// Reserva para o que a Playfair não tem: emojis coloridos.
const FAMILIA_EMOJI = 'Noto Color Emoji';

registrarFonte('PlayfairDisplay.ttf', FAMILIA_FRASE);
registrarFonte('PlayfairDisplay-Italic.ttf', FAMILIA_AUTOR);
registrarFonte('NotoColorEmoji.ttf', FAMILIA_EMOJI);

function registrarFonte(arquivo, familia) {
  const caminho = fileURLToPath(new URL(`../../assets/fontes/${arquivo}`, import.meta.url));
  if (!GlobalFonts.registerFromPath(caminho, familia)) {
    throw new Error(`Não foi possível carregar a fonte ${caminho}`);
  }
}

/**
 * @param {object} opcoes
 * @param {string} opcoes.texto Frase, sem aspas.
 * @param {string} opcoes.autor Nome exibido embaixo da frase.
 * @param {string | Buffer | URL} [opcoes.retrato] Caminho, URL ou bytes da imagem.
 *   Sem retrato, a frase ocupa a imagem inteira.
 * @returns {Promise<Buffer>} PNG de 1200x630.
 */
export async function gerarImagem({ texto, autor, retrato }) {
  const canvas = createCanvas(LARGURA, ALTURA);
  const ctx = canvas.getContext('2d');

  const imagem = retrato && (await loadImage(retrato));
  const paleta = imagem ? extrairPaleta(amostrarCores(imagem)) : PALETA_NEUTRA;

  ctx.fillStyle = `rgb(${paleta.fundo})`;
  ctx.fillRect(0, 0, LARGURA, ALTURA);

  if (imagem) desenharRetrato(ctx, imagem, paleta.fundo);

  const inicio = retrato ? LARGURA_RETRATO : MARGEM * 2;
  const fim = LARGURA - (retrato ? MARGEM : MARGEM * 2);
  desenharCitacao(ctx, { texto, autor, corAutor: paleta.autor, x: inicio, largura: fim - inicio });

  return canvas.encode('png');
}

/** Pixels de uma miniatura do trecho visível do retrato, suficientes para achar as cores. */
function amostrarCores(imagem) {
  const largura = LARGURA_RETRATO / 10;
  const altura = ALTURA / 10;
  const ctx = createCanvas(largura, altura).getContext('2d');
  preencher(ctx, imagem, largura, altura);
  return ctx.getImageData(0, 0, largura, altura).data;
}

/**
 * Cobre a área inteira (como "object-fit: cover"), cortando mais embaixo do que em
 * cima para preservar o rosto.
 */
function preencher(ctx, imagem, larguraArea, alturaArea) {
  const escala = Math.max(larguraArea / imagem.width, alturaArea / imagem.height);
  const largura = imagem.width * escala;
  const altura = imagem.height * escala;
  ctx.drawImage(imagem, (larguraArea - largura) / 2, (alturaArea - altura) * 0.2, largura, altura);
}

function desenharRetrato(ctx, imagem, fundo) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, LARGURA_RETRATO, ALTURA);
  ctx.clip();
  preencher(ctx, imagem, LARGURA_RETRATO, ALTURA);
  ctx.restore();

  const lateral = ctx.createLinearGradient(0, 0, LARGURA_RETRATO, 0);
  lateral.addColorStop(0, `rgba(${fundo}, 0.1)`);
  lateral.addColorStop(0.45, `rgba(${fundo}, 0.25)`);
  lateral.addColorStop(0.95, `rgba(${fundo}, 1)`);
  lateral.addColorStop(1, `rgba(${fundo}, 1)`);
  ctx.fillStyle = lateral;
  // 1px a mais evita uma costura visível na borda do retrato.
  ctx.fillRect(0, 0, LARGURA_RETRATO + 1, ALTURA);
}

function desenharCitacao(ctx, { texto, autor, corAutor, x, largura }) {
  const alturaMaxima = ALTURA - MARGEM * 2 - FONTE_AUTOR.maxima - ESPACO_AUTOR;
  const { linhas, fonte } = ajustarFrase(ctx, `“${texto}”`, largura, alturaMaxima);
  const alturaLinha = fonte.tamanho * FONTE_FRASE.entrelinha;
  const alturaFrase = linhas.length * alturaLinha;
  const alturaBloco = alturaFrase + ESPACO_AUTOR + FONTE_AUTOR.maxima;
  const topo = (ALTURA - alturaBloco) / 2;
  const centro = x + largura / 2;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f4f1ea';
  linhas.forEach((linha, i) => escrever(ctx, fonte, linha, centro, topo + alturaLinha * (i + 0.5)));

  const assinatura = ajustarAutor(ctx, autor, largura);
  ctx.fillStyle = corAutor;
  escrever(ctx, assinatura.fonte, assinatura.texto, centro, topo + alturaFrase + ESPACO_AUTOR + FONTE_AUTOR.maxima / 2);
}

// Texto e emojis são medidos e desenhados em pedaços, cada um com a sua fonte.
// Assim o resultado não depende da troca automática de fonte do canvas, que
// procura fontes do sistema, e o container do Render não tem nenhuma.
// ©, ® e ™ sem o seletor de emoji contam como pictogramas, mas são texto comum.
const EMOJI = /^\p{RGI_Emoji}$|(?![©®™])\p{Extended_Pictographic}|\p{Regional_Indicator}/v;

function pedacos(texto) {
  const lista = [];
  for (const { segment } of GRAFEMAS.segment(texto)) {
    const emoji = EMOJI.test(segment);
    const ultimo = lista.at(-1);
    if (ultimo?.emoji === emoji) ultimo.texto += segment;
    else lista.push({ texto: segment, emoji });
  }
  return lista;
}

function usarFonte(ctx, { tamanho, familia }, emoji) {
  ctx.font = `${tamanho}px "${emoji ? FAMILIA_EMOJI : familia}"`;
}

function medir(ctx, fonte, texto) {
  let largura = 0;
  for (const { texto: trecho, emoji } of pedacos(texto)) {
    usarFonte(ctx, fonte, emoji);
    largura += ctx.measureText(trecho).width;
  }
  return largura;
}

/** Desenha o texto centrado em x. */
function escrever(ctx, fonte, texto, x, y) {
  let posicao = x - medir(ctx, fonte, texto) / 2;
  for (const { texto: trecho, emoji } of pedacos(texto)) {
    usarFonte(ctx, fonte, emoji);
    ctx.fillText(trecho, posicao, y);
    posicao += ctx.measureText(trecho).width;
  }
}

/** Maior fonte em que a frase cabe. Se nem a mínima couber, corta com reticências. */
function ajustarFrase(ctx, frase, largura, alturaMaxima) {
  let linhas;
  for (let tamanho = FONTE_FRASE.maxima; tamanho >= FONTE_FRASE.minima; tamanho -= 2) {
    const fonte = { tamanho, familia: FAMILIA_FRASE };
    linhas = quebrarLinhas(ctx, fonte, frase, largura);
    if (linhas.length * tamanho * FONTE_FRASE.entrelinha <= alturaMaxima) return { linhas, fonte };
  }

  const fonte = { tamanho: FONTE_FRASE.minima, familia: FAMILIA_FRASE };
  const maximoLinhas = Math.floor(alturaMaxima / (fonte.tamanho * FONTE_FRASE.entrelinha));
  linhas = linhas.slice(0, maximoLinhas);
  linhas.push(cortar(ctx, fonte, linhas.pop(), largura, '…”'));
  return { linhas, fonte };
}

/** Maior fonte em que o nome cabe. Se nem a mínima couber, corta com reticências. */
function ajustarAutor(ctx, autor, largura) {
  const texto = `— ${autor}`;
  for (let tamanho = FONTE_AUTOR.maxima; tamanho >= FONTE_AUTOR.minima; tamanho -= 2) {
    const fonte = { tamanho, familia: FAMILIA_AUTOR };
    if (medir(ctx, fonte, texto) <= largura) return { texto, fonte };
  }
  const fonte = { tamanho: FONTE_AUTOR.minima, familia: FAMILIA_AUTOR };
  return { texto: cortar(ctx, fonte, texto, largura, '…'), fonte };
}

function cortar(ctx, fonte, texto, largura, sufixo) {
  const letras = Array.from(GRAFEMAS.segment(texto), ({ segment }) => segment);
  while (letras.length && medir(ctx, fonte, letras.join('') + sufixo) > largura) letras.pop();
  return letras.join('').trimEnd() + sufixo;
}

function quebrarLinhas(ctx, fonte, texto, largura) {
  const cabe = (trecho) => medir(ctx, fonte, trecho) <= largura;
  const linhas = [];

  for (const paragrafo of texto.split('\n')) {
    let linha = '';
    for (const palavra of paragrafo.split(/\s+/).filter(Boolean)) {
      const tentativa = linha ? `${linha} ${palavra}` : palavra;
      if (cabe(tentativa)) {
        linha = tentativa;
        continue;
      }
      if (linha) linhas.push(linha);
      linha = '';
      // Palavra maior que a linha inteira (um link, "kkkkkk...", uma fila de emojis):
      // quebra por letra.
      for (const { segment: letra } of GRAFEMAS.segment(palavra)) {
        if (linha && !cabe(linha + letra)) {
          linhas.push(linha);
          linha = '';
        }
        linha += letra;
      }
    }
    if (linha) linhas.push(linha);
  }
  return linhas;
}
