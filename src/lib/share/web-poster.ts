import { Asset } from 'expo-asset';

export type PosterContent = { title: string; facts: string; date: string };

const SCALE = 3;
const WIDTH = 360 * SCALE;
const PHOTO = 270 * SCALE;
const FOOTER = 150 * SCALE;
const PADDING = 20 * SCALE;
const VERTICAL = 16 * SCALE;
const TITLE_SIZE = 24 * SCALE;
const TITLE_LINE = 30 * SCALE;
const FACTS_SIZE = 14 * SCALE;
const BRAND_SIZE = 13 * SCALE;
const LOGO = 22 * SCALE;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const wrapLines = (
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && context.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && context.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1);
  }
  kept[maxLines - 1] = `${last}…`;

  return kept;
};

const roundedRect = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  radius: number,
) => {
  context.beginPath();
  context.roundRect(x, y, size, size, radius);
};

const loadLogo = async (): Promise<ImageBitmap | null> => {
  try {
    const response = await fetch(Asset.fromModule(require('../../../assets/images/icon.png')).uri);

    return await createImageBitmap(await response.blob());
  } catch {
    return null;
  }
};

export const renderWebPoster = async (photo: Blob, content: PosterContent): Promise<Blob> => {
  const [bitmap, logo] = await Promise.all([createImageBitmap(photo), loadLogo()]);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = PHOTO + FOOTER;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');

  context.fillStyle = '#FAF6F0';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const scale = Math.max(WIDTH / bitmap.width, PHOTO / bitmap.height);
  const sourceWidth = WIDTH / scale;
  const sourceHeight = PHOTO / scale;
  context.drawImage(
    bitmap,
    (bitmap.width - sourceWidth) / 2,
    (bitmap.height - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    0,
    0,
    WIDTH,
    PHOTO,
  );
  bitmap.close();

  context.textBaseline = 'alphabetic';
  context.fillStyle = '#2B2118';
  context.font = `600 ${TITLE_SIZE}px ${FONT}`;
  const lines = wrapLines(context, content.title, WIDTH - PADDING * 2, 2);
  let y = PHOTO + VERTICAL + TITLE_SIZE;
  for (const line of lines) {
    context.fillText(line, PADDING, y);
    y += TITLE_LINE;
  }

  if (content.facts) {
    context.fillStyle = '#7A6A58';
    context.font = `${FACTS_SIZE}px ${FONT}`;
    context.fillText(content.facts, PADDING, y - TITLE_LINE + TITLE_SIZE * 0.45 + FACTS_SIZE);
  }

  const rowCenter = PHOTO + FOOTER - VERTICAL - LOGO / 2;
  let brandX = PADDING;
  if (logo) {
    context.save();
    roundedRect(context, PADDING, rowCenter - LOGO / 2, LOGO, 6 * SCALE);
    context.clip();
    context.drawImage(logo, PADDING, rowCenter - LOGO / 2, LOGO, LOGO);
    context.restore();
    logo.close();
    brandX += LOGO + 8 * SCALE;
  }

  context.textBaseline = 'middle';
  context.fillStyle = '#B8662B';
  context.font = `${BRAND_SIZE}px ${FONT}`;
  context.letterSpacing = `${BRAND_SIZE * 0.1}px`;
  context.fillText('CHLEBEK', brandX, rowCenter);

  context.letterSpacing = '0px';
  context.fillStyle = '#7A6A58';
  context.textAlign = 'right';
  context.fillText(content.date, WIDTH - PADDING, rowCenter);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('canvas'))),
      'image/jpeg',
      0.92,
    );
  });
};
