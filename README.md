# extended-lyrio

A Tampermonkey userscript that enhances the Lyrio OJ experience with modern UI improvements and productivity tools.

[![GitHub release](https://img.shields.io/github/v/release/Eletary/extended-lyrio)](https://github.com/Eletary/extended-lyrio/releases)
[![GitHub stars](https://img.shields.io/github/stars/Eletary/extended-lyrio)](https://github.com/Eletary/extended-lyrio/stargazers)

## ✨ Features

- [x] **Hitokoto** — Switch between CandyBar and Hitokoto quotes in the sidebar and refresh anytime
- [x] **Typo Fixer** — Auto-fixes typos in page title and header (e.g., "nflsoj" → "NFLSOJ")
- [x] **Copy Code** — One-click code copying with visual feedback

Stay tuned for more features! 🚀

### CandyBar quotes

The sidebar defaults to the [CandyBar quote library](https://eletary.github.io/candybar/).
It displays a quote and its actual speaker. Individual
dialogue messages participate in the draw, while messages excluded by the library stay
excluded. Refreshing avoids immediately repeating the same CandyBar message.

Hover over the card, tap it on a touchscreen, or tab to the source selector to switch
to Hitokoto. The script remembers your choice.
Each CandyBar draw requests one message from `GET /api/random`. Refreshing passes
the previous message ID as `exclude`. Both sources require a network connection
and receive no site cookies. Use the refresh button to retry after a network error.

## 📦 Installation

1. Install [Tampermonkey](https://www.tampermonkey.net) for your browser.
2. Click the link below to install the script:
   👉 **[Install extended-lyrio](https://github.com/Eletary/extended-lyrio/releases/latest/download/extended-lyrio.user.js)**

⭐ If you find this useful, consider giving it a star! It helps others discover the project.

## 🛠️ Development

For local testing, run `npx wrangler@4 dev --local` in the CandyBar repository.
The default local API origin is `http://127.0.0.1:8787`. Set `CANDYBAR_API_ORIGIN`
to use a different endpoint. The build derives the userscript's `@connect` host
from this origin. For releases, set the GitHub Actions repository variable
`CANDYBAR_API_ORIGIN` to the deployed HTTPS origin without a path.

```bash
npm install
npm test
npm run dev
npm run build
```

## 📄 License

ISC © Eletary
