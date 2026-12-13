import { requestJson } from '../utils/request';

export type QuoteSource = 'candybar' | 'hitokoto';
export type Quote = { id: string; text: string; author: string; url?: string };
const candybarHome = 'https://eletary.github.io/candybar/';
let candybarPool: Promise<Quote[]> | undefined;

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

async function loadCandybarPool(): Promise<Quote[]> {
  const data = await requestJson(`${candybarHome}quotes.json`);
  if (!data || typeof data !== 'object') throw new Error('Invalid CandyBar feed');
  const feed = data as { version?: unknown; quotes?: unknown };
  if (feed.version !== 1 || !Array.isArray(feed.quotes) || !feed.quotes.length) {
    throw new Error('CandyBar feed has no quotes');
  }
  return feed.quotes.map((value: unknown): Quote => {
    if (!value || typeof value !== 'object') throw new Error('Invalid CandyBar quote');
    const quote = value as Record<string, unknown>;
    if (!nonempty(quote.id) || !nonempty(quote.entryId) ||
        !/^CB-[A-Za-z0-9-]+$/.test(quote.entryId) ||
        !nonempty(quote.text) || !nonempty(quote.author)) {
      throw new Error('Invalid CandyBar quote');
    }
    return {
      id: quote.id,
      text: quote.text,
      author: quote.author,
      url: `${candybarHome}#/entry/${encodeURIComponent(quote.entryId)}`,
    };
  });
}

export async function fetchQuote(source: QuoteSource, previousCandybarId?: string): Promise<Quote> {
  if (source === 'candybar') {
    if (!candybarPool) {
      candybarPool = loadCandybarPool().catch((error: unknown) => {
        candybarPool = undefined;
        throw error;
      });
    }
    const pool = await candybarPool;
    const candidates = pool.length > 1 ? pool.filter((quote) => quote.id !== previousCandybarId) : pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  const data = await requestJson('https://v1.hitokoto.cn/?c=a');
  if (!data || typeof data !== 'object') throw new Error('Invalid Hitokoto response');
  const quote = data as Record<string, unknown>;
  const author = nonempty(quote.from_who) ? quote.from_who : quote.from;
  if (!nonempty(quote.hitokoto) || !nonempty(author)) throw new Error('Invalid Hitokoto quote');
  return { id: String(quote.id ?? ''), text: quote.hitokoto, author };
}
