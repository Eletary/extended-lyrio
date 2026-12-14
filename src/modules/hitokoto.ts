import { waitForElement } from '../utils/dom';
import { fetchQuote, type QuoteSource } from './hitokoto-data';

const sourcePreference = 'hitokoto_source';

export async function initHitokoto(): Promise<void> {
  try {
    const sidebar = await waitForElement('.five.wide.column');
    if (sidebar.querySelector('.hitokoto-module')) return;

    sidebar.insertAdjacentHTML('afterbegin', `
      <section class="hitokoto-module" style="margin-bottom: 1em;" aria-label="Hitokoto (ヒトコト)" tabindex="-1">
        <style>
          .hitokoto-module .hitokoto-heading {
            display: flex !important; align-items: center; gap: .65em;
          }
          .hitokoto-module .hitokoto-heading > .icon { margin: 0; }
          .hitokoto-module .hitokoto-title { flex: 1; }
          .hitokoto-module .hitokoto-footer {
            display: flex; align-items: center; justify-content: space-between; gap: .5em;
          }
          .hitokoto-module .hitokoto-source {
            min-width: 0; max-width: 7.5em; border: 0; border-radius: .25em;
            background: transparent; color: inherit; font: inherit;
            font-size: .85em; padding: 0; cursor: pointer;
            opacity: 0; pointer-events: none; transition: opacity .15s;
          }
          .hitokoto-module:hover .hitokoto-source,
          .hitokoto-module .hitokoto-source:focus-visible {
            opacity: 1; pointer-events: auto;
          }
          @media (hover: none) {
            .hitokoto-module:focus-within .hitokoto-source { opacity: 1; pointer-events: auto; }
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
          <span class="hitokoto-title">Hitokoto (ヒトコト)</span>
          <button type="button" class="hitokoto-refresh" title="Refresh" aria-label="Refresh">
            <i aria-hidden="true" class="redo icon"></i>
          </button>
        </h4>
        <div class="ui bottom attached center aligned segment">
          <p class="hitokoto-text hitokoto-quote" aria-live="polite" hidden></p>
          <div class="hitokoto-skeleton ui placeholder" aria-hidden="true">
            <div class="paragraph"><div class="line"></div><div class="line"></div><div class="line"></div></div>
          </div>
          <div class="hitokoto-footer">
            <select class="hitokoto-source" aria-label="一言来源">
              <option value="candybar">CandyBar</option>
              <option value="hitokoto">Hitokoto</option>
            </select>
            <span class="hitokoto-author" aria-live="polite"></span>
          </div>
        </div>
      </section>
    `);

    const moduleEl = sidebar.querySelector<HTMLElement>('.hitokoto-module')!;
    const textDisplay = moduleEl.querySelector<HTMLElement>('.hitokoto-text')!;
    const author = moduleEl.querySelector<HTMLElement>('.hitokoto-author')!;
    const skeleton = moduleEl.querySelector<HTMLElement>('.hitokoto-skeleton')!;
    const refreshBtn = moduleEl.querySelector<HTMLButtonElement>('.hitokoto-refresh')!;
    const sourceSelect = moduleEl.querySelector<HTMLSelectElement>('.hitokoto-source')!;
    const preference = GM_getValue<string>(sourcePreference, 'candybar');
    sourceSelect.value = preference === 'hitokoto' ? 'hitokoto' : 'candybar';
    let previousCandybarId: string | undefined;
    let loadSequence = 0;

    async function loadHitokoto() {
      const sequence = ++loadSequence;
      const source = sourceSelect.value as QuoteSource;
      textDisplay.hidden = true;
      author.textContent = '';
      skeleton.hidden = false;
      refreshBtn.disabled = true;
      moduleEl.setAttribute('aria-busy', 'true');
      try {
        const quote = await fetchQuote(source, previousCandybarId);
        if (sequence !== loadSequence || !moduleEl.isConnected) return;
        textDisplay.textContent = quote.text;
        author.textContent = `—— ${quote.author}`;
        if (source === 'candybar') previousCandybarId = quote.id;
      } catch (error) {
        if (sequence !== loadSequence || !moduleEl.isConnected) return;
        textDisplay.textContent = '一言加载失败，请稍后重试';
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
