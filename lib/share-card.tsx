import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { SITE_CARD, type ShareCardContent } from '@/lib/share-card-content';
import { SHARE_CARD_SIZE, SITE_NAME } from '@/lib/share-metadata';

/*
 * The picture a link unfurls with: the Provela mark and one headline on the left, the
 * page's own picture on the right, rising out of the dark.
 *
 * Type never sits on the picture. Key art and event flyers carry lettering of their
 * own, and a headline laid over them is unreadable.
 *
 * It is sent as a JPEG of around 100 KB. `next/og` only makes PNGs, and a PNG with a
 * photograph in it runs past 1 MB, which WhatsApp will not show.
 */

const { width: WIDTH, height: HEIGHT } = SHARE_CARD_SIZE;

// The site's colours (app/globals.css) as the browser draws them, in hex: the image
// renderer does not read oklch.
const INK = '#04070C';
const PAPER = '#F5F9FC';
const BODY = '#B9C0CA';
const BLUE = '#4392F7';
const ION = '#5EDDFE';
const GOLD = '#F5C34F';
const GOLD_MUTED = '#C9A453';

/** The raised edge under the hero's blue line (.text-extrude in app/globals.css). */
const EXTRUDE =
  '0 1px 0 #2767ad, 0 2px 0 #1f548f, 0 3px 0 #194574, 0 4px 0 #12365b, 0 5px 0 #0d2944, 0 6px 0 #081d31, 0 8px 10px rgba(0,0,0,0.45)';

/** LOGOS-03.png is 1229 × 203. */
const LOGO_RATIO = 1229 / 203;

/** The picture fills the right of the card. Near square, so portrait posters and wide photos both keep their subject. */
const ART = { width: 700, height: HEIGHT };

/** The text column, from the left edge of the card. */
const COLUMN = { left: 72, width: 548 };

/** A source picture smaller than this would be blown up into mush, so the stage art is used instead. */
const MIN_SOURCE = { width: 420, height: 250 };

const FETCH_TIMEOUT_MS = 5000;

/** Uploads are capped at 5 MB; anything far past that is not a picture worth waiting for. */
const MAX_SOURCE_BYTES = 12 * 1024 * 1024;

/** A day at the CDN, then refreshed in the background. An edit gets a new address anyway (see shareCardPath). */
const CACHE_CONTROL = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800';

type CardFont = { name: string; data: Buffer; weight: 600 | 700; style: 'normal' };

/** Keeps one load in flight and forgets a failed one, so a bad read is retried on the next card. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  return () => {
    pending ??= load().catch((error) => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}

// Paths are written out in full so the build can see which files the image route needs.
const loadFonts = once(async (): Promise<CardFont[]> => {
  const [semibold, bold, semiboldExt, boldExt] = await Promise.all([
    readFile(join(process.cwd(), 'assets/share-card/chakra-petch-latin-600.woff')),
    readFile(join(process.cwd(), 'assets/share-card/chakra-petch-latin-700.woff')),
    readFile(join(process.cwd(), 'assets/share-card/chakra-petch-latin-ext-600.woff')),
    readFile(join(process.cwd(), 'assets/share-card/chakra-petch-latin-ext-700.woff')),
  ]);
  const font = (data: Buffer, weight: 600 | 700): CardFont => ({
    name: 'Chakra Petch',
    data,
    weight,
    style: 'normal',
  });
  // The extended files follow the basic ones: they carry the cedi sign and accented names.
  return [font(semibold, 600), font(bold, 700), font(semiboldExt, 600), font(boldExt, 700)];
});

const loadLogo = once(async () => {
  const file = await readFile(join(process.cwd(), 'public/images/LOGOS-03.png'));
  const png = await sharp(file).resize({ height: 240 }).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
});

/** A picture cut to a given shape. `focus` picks which part is kept. */
async function crop(
  source: Buffer,
  size: { width: number; height: number },
  focus: string | number = sharp.strategy.attention,
): Promise<string> {
  const image = sharp(source).rotate();
  const { width = 0, height = 0 } = await image.metadata();
  if (width < MIN_SOURCE.width || height < MIN_SOURCE.height) {
    throw new Error(`Source image is too small for a share card (${width} × ${height}).`);
  }
  const jpeg = await image
    .resize(size.width, size.height, { fit: 'cover', position: focus })
    .jpeg({ quality: 84 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
}

const readStageArt = once(() => readFile(join(process.cwd(), 'public/images/provela-hero-bg.png')));

/** The stage fills the site-wide card. */
const loadStageWide = once(async () => crop(await readStageArt(), SHARE_CARD_SIZE));

/** Its lit right-hand side stands in for a page with no usable picture. */
const loadStagePanel = once(async () => crop(await readStageArt(), ART, 'east'));

/**
 * The picture for a page's card, cut around its busiest part. Content images are read
 * over the network: uploads live on Cloudinary, and a site path such as
 * "/images/codm.jpg" is fetched from the site itself. Anything missing, unreachable or
 * too small falls back to the stage art, so a card always has a picture.
 */
async function loadArt(image: string | undefined, origin: string | undefined): Promise<string> {
  const source = image?.trim();
  if (source) {
    try {
      const url = new URL(source, origin);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Not a web address.');
      const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      if (!response.ok) throw new Error(`Image responded ${response.status}.`);
      if (Number(response.headers.get('content-length')) > MAX_SOURCE_BYTES) throw new Error('Image is too large.');
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > MAX_SOURCE_BYTES) throw new Error('Image is too large.');
      return await crop(bytes, ART);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.warn(`[share-card] Using the stage art in place of "${source}": ${reason}`);
    }
  }
  return loadStagePanel();
}

/** A headline up to this long is set in even lines. Past it, evening out fights the line limit and squeezes the text. */
const BALANCED_UP_TO = 56;

/** Short names are set large; long headlines step down so they still fit the column. */
function titleSize(title: string): number {
  const length = title.trim().length;
  if (length <= 14) return 92;
  if (length <= 30) return 72;
  if (length <= BALANCED_UP_TO) return 58;
  if (length <= 90) return 48;
  return 40;
}

/**
 * Chakra Petch has no cedi sign (₵), and a missing glyph draws as an empty box. The
 * cent sign is the long-standing way to write it ("GH¢"), and the typeface has that.
 */
function inCardType(text: string): string {
  return text.replace(/₵/g, '¢');
}

const fill = { position: 'absolute', top: 0, left: 0, width: WIDTH, height: HEIGHT } as const;

/** The site-wide card: the homepage hero as a picture. The mark, the question, the line beneath. */
function BrandCard({ logo, art }: { logo: string; art: string }) {
  const logoHeight = 46;
  const [first, second] = SITE_CARD.headline;
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: WIDTH,
        height: HEIGHT,
        backgroundColor: INK,
        color: PAPER,
        fontFamily: 'Chakra Petch',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={art} alt="" width={WIDTH} height={HEIGHT} style={fill} />
      <div
        style={{
          ...fill,
          display: 'flex',
          backgroundImage: 'linear-gradient(180deg, rgba(4,7,12,0.66) 0%, rgba(4,7,12,0.8) 100%)',
        }}
      />
      <div style={{ ...fill, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={Math.round(logoHeight * LOGO_RATIO)} height={logoHeight} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 34,
            fontSize: 148,
            fontWeight: 700,
            lineHeight: 0.92,
            letterSpacing: '-0.025em',
            textTransform: 'uppercase',
          }}
        >
          <span>{first}</span>
          <span style={{ color: BLUE, textShadow: EXTRUDE }}>{second}</span>
        </div>
        <div
          style={{
            display: 'block',
            maxWidth: 800,
            marginTop: 34,
            fontSize: 28,
            fontWeight: 600,
            lineHeight: 1.4,
            textAlign: 'center',
            textWrap: 'balance',
            color: BODY,
          }}
        >
          {SITE_CARD.blurb}
        </div>
      </div>
    </div>
  );
}

/** A page's card: mark, state, headline and date on the left; its picture on the right. */
function PageCard({ content, logo, art }: { content: ShareCardContent; logo: string; art: string }) {
  const logoHeight = 40;
  const artLeft = WIDTH - ART.width;
  const line = { display: 'flex', fontSize: 28, fontWeight: 600, lineHeight: 1.2 } as const;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        width: WIDTH,
        height: HEIGHT,
        backgroundColor: INK,
        color: PAPER,
        fontFamily: 'Chakra Petch',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={art}
        alt=""
        width={ART.width}
        height={ART.height}
        style={{ position: 'absolute', top: 0, left: artLeft }}
      />
      {/* The picture's left edge dissolves into the dark, so there is no box around it. */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: artLeft - 1,
          width: ART.width + 1,
          height: HEIGHT,
          display: 'flex',
          backgroundImage:
            'linear-gradient(90deg, rgba(4,7,12,1) 0%, rgba(4,7,12,0.9) 14%, rgba(4,7,12,0.5) 36%, rgba(4,7,12,0.12) 58%, rgba(4,7,12,0) 72%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: COLUMN.left,
          width: COLUMN.width,
          height: HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '58px 0 60px',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={Math.round(logoHeight * LOGO_RATIO)} height={logoHeight} />

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {content.kicker && (
            <div style={{ ...line, color: ION, marginBottom: 14 }}>{inCardType(content.kicker)}</div>
          )}
          <div
            style={{
              display: 'block',
              fontSize: titleSize(content.title),
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.01em',
              textWrap: content.title.trim().length <= BALANCED_UP_TO ? 'balance' : 'wrap',
              lineClamp: 6,
            }}
          >
            {inCardType(content.title)}
          </div>
          {content.detail && (
            <div style={{ ...line, marginTop: 22, color: 'rgba(247,249,252,0.74)' }}>
              {inCardType(content.detail)}
            </div>
          )}
          {content.prize && (
            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: content.detail ? 10 : 22 }}>
              <span style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.1, color: GOLD }}>
                {inCardType(content.prize)}
              </span>
              <span style={{ ...line, marginLeft: 12, color: GOLD_MUTED }}>prize pool</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Draws a card and answers with it. Leave `content` out for the site-wide card.
 * `origin` is the address the request came in on, used to reach pictures stored on the
 * site itself.
 */
export async function renderShareCard(content?: ShareCardContent, origin?: string): Promise<Response> {
  const [fonts, logo, art] = await Promise.all([
    loadFonts(),
    loadLogo(),
    content ? loadArt(content.image, origin) : loadStageWide(),
  ]);

  const card = content ? (
    <PageCard content={content} logo={logo} art={art} />
  ) : (
    <BrandCard logo={logo} art={art} />
  );
  const png = await new ImageResponse(card, { ...SHARE_CARD_SIZE, fonts }).arrayBuffer();

  // 4:4:4 keeps the coloured type crisp; the default halves colour detail and smears it.
  const jpeg = await sharp(Buffer.from(png))
    .jpeg({ quality: 86, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Content-Disposition': `inline; filename="${SITE_NAME.toLowerCase().replace(/\s+/g, '-')}.jpg"`,
      'Cache-Control': CACHE_CONTROL,
    },
  });
}
