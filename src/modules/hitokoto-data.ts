import { requestJson } from '../utils/request';

export type QuoteSource = 'candybar' | 'hitokoto';
type Quote = { id: string; text: string; author: string };
declare const CANDYBAR_API_URL: string;

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function fetchQuote(source: QuoteSource, previousCandybarId?: string): Promise<Quote> {
  if (source === 'candybar') {
    const query = previousCandybarId ? '?exclude=' + encodeURIComponent(previousCandybarId) : '';
    const data = await requestJson(CANDYBAR_API_URL + query);
    if (!data || typeof data !== 'object') throw new Error('Invalid CandyBar response');
    const quote = data as Record<string, unknown>;
    if (!nonempty(quote.id) || !nonempty(quote.text) || !nonempty(quote.author)) {
      throw new Error('Invalid CandyBar quote');
    }
    return { id: quote.id, text: quote.text, author: quote.author };
  }
  const data = await requestJson('https://v1.hitokoto.cn/?c=a');
  if (!data || typeof data !== 'object') throw new Error('Invalid Hitokoto response');
  const quote = data as Record<string, unknown>;
  const author = nonempty(quote.from_who) ? quote.from_who : quote.from;
  if (!nonempty(quote.hitokoto) || !nonempty(author)) throw new Error('Invalid Hitokoto quote');
  return { id: String(quote.id ?? ''), text: quote.hitokoto, author };
}
