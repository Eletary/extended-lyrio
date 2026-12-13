import { waitForElement } from '../utils/dom';
import { fetchQuote, type Quote, type QuoteSource } from './hitokoto-data';

const sourcePreference = 'hitokoto_source';

export async function initHitokoto(): Promise<void> {
  try {
    const sidebar = await waitForElement('.five.wide.column');
    if (sidebar.querySelector('.hitokoto-module')) return;

    sidebar.insertAdjacentHTML('afterbegin', `
      <section class="hitokoto-module" style="margin-bottom: 1em;" aria-label="随机一言">
        <style>
          .hitokoto-module .hitokoto-heading {
            display: flex !important; align-items: center; gap: .65em;
          }
          .hitokoto-module .hitokoto-heading > .icon { margin: 0; }
          .hitokoto-module .hitokoto-title { flex: 1; white-space: nowrap; }
          .hitokoto-module .hitokoto-source {
            min-width: 0; max-width: 7.5em; border: 0; border-radius: .25em;
            background: transparent; color: inherit; font: inherit;
            font-size: .85em; padding: .2em; cursor: pointer;
          }
          .hitokoto-module .hitokoto-source option { color: #222; background: #fff; }
          .hitokoto-module .hitokoto-refresh {
            border: 0; padding: .2em; background: transparent; color: inherit;
            opacity: .5; cursor: pointer; font-size: 1em; flex-shrink: 0;
          }
          .hitokoto-module .hitokoto-refresh .icon { margin: 0; }
          .hitokoto-module .hitokoto-refresh:hover { opacity: .85; }
          .hitokoto-module .hitokoto-refresh:disabled { opacity: .2; cursor: wait; }
          .hitokoto-module .hitokoto-quote { margin: .2em 0 1em; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
          .hitokoto-module .hitokoto-author { text-align: right; opacity: .65; font-size: .95em; overflow-wrap: anywhere; }
          .hitokoto-module .hitokoto-original { display: block; margin-top: .8em; font-size: .85em; }
          .hitokoto-module .hitokoto-text[hidden],
          .hitokoto-module .hitokoto-skeleton[hidden] { display: none !important; }
          .hitokoto-module .hitokoto-skeleton.ui.placeholder,
          .hitokoto-module .hitokoto-skeleton.ui.placeholder::before,
          .hitokoto-module .hitokoto-skeleton .line,
          .hitokoto-module .hitokoto-skeleton .line::after {
            background-color: var(--theme-background, #fff) !important;
          }
          .hitokoto-module .hitokoto-skeleton { min-height: 60px; margin-top: .3em; }
        </style>
        <h4 class="ui block top attached header _header_1efka_1 hitokoto-heading">
          <i aria-hidden="true" class="quote left icon"></i>
          <span class="hitokoto-title">随机一言</span>
          <select class="hitokoto-source" aria-label="一言来源">
            <option value="candybar">CandyBar</option>
            <option value="hitokoto">Hitokoto</option>
          </select>
          <button type="button" class="hitokoto-refresh" title="换一句" aria-label="换一句">
            <i aria-hidden="true" class="redo icon"></i>
          </button>
        </h4>
        <div class="ui bottom attached center aligned segment">
          <div class="hitokoto-text" aria-live="polite" aria-atomic="true" hidden></div>
          <div class="hitokoto-skeleton ui placeholder" aria-hidden="true">
            <div class="paragraph"><div class="line"></div><div class="line"></div><div class="line"></div></div>
          </div>
        </div>
      </section>
    `);

    const moduleEl = sidebar.querySelector<HTMLElement>('.hitokoto-module')!;
    const textDisplay = moduleEl.querySelector<HTMLElement>('.hitokoto-text')!;
    const skeleton = moduleEl.querySelector<HTMLElement>('.hitokoto-skeleton')!;
    const refreshBtn = moduleEl.querySelector<HTMLButtonElement>('.hitokoto-refresh')!;
    const sourceSelect = moduleEl.querySelector<HTMLSelectElement>('.hitokoto-source')!;
    const preference = GM_getValue<string>(sourcePreference, 'candybar');
    sourceSelect.value = preference === 'hitokoto' ? 'hitokoto' : 'candybar';
    let previousCandybarId: string | undefined;
    let loadSequence = 0;

    function render(quote: Quote) {
      const text = document.createElement('p');
      text.className = 'hitokoto-quote';
      text.textContent = quote.text;
      const author = document.createElement('div');
      author.className = 'hitokoto-author';
      author.textContent = `—— ${quote.author}`;
      textDisplay.replaceChildren(text, author);
      if (quote.url) {
        const original = document.createElement('a');
        original.className = 'hitokoto-original';
        original.textContent = '查看原文';
        original.href = quote.url;
        original.target = '_blank';
        original.rel = 'noopener noreferrer';
        textDisplay.append(original);
      }
    }

    async function loadHitokoto() {
      const sequence = ++loadSequence;
      const source = sourceSelect.value as QuoteSource;
      textDisplay.hidden = true;
      skeleton.hidden = false;
      refreshBtn.disabled = true;
      moduleEl.setAttribute('aria-busy', 'true');
      try {
        const quote = await fetchQuote(source, previousCandybarId);
        if (sequence !== loadSequence || !moduleEl.isConnected) return;
        render(quote);
        if (source === 'candybar') previousCandybarId = quote.id;
      } catch (error) {
        if (sequence !== loadSequence || !moduleEl.isConnected) return;
        textDisplay.textContent = '一言加载失败，请点击右上角重试';
        console.warn('[Hitokoto]', error);
      } finally {
        if (sequence === loadSequence && moduleEl.isConnected) {
          textDisplay.hidden = false;
          skeleton.hidden = true;
          refreshBtn.disabled = false;
          moduleEl.setAttribute('aria-busy', 'false');
        }
      }
    }

    refreshBtn.addEventListener('click', () => { void loadHitokoto(); });
    sourceSelect.addEventListener('change', () => {
      GM_setValue(sourcePreference, sourceSelect.value);
      void loadHitokoto();
    });
    await loadHitokoto();
  } catch (error) {
    console.warn('[Hitokoto]', error);
  }
}
