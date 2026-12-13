# extended-lyrio

A Tampermonkey userscript that enhances the Lyrio OJ experience with modern UI improvements and productivity tools.

[![GitHub release](https://img.shields.io/github/v/release/Eletary/extended-lyrio)](https://github.com/Eletary/extended-lyrio/releases)
[![GitHub stars](https://img.shields.io/github/stars/Eletary/extended-lyrio)](https://github.com/Eletary/extended-lyrio/stargazers)

## ✨ Features

- [x] **Hitokoto** — CandyBar quotes on the sidebar, with optional Hitokoto source switching; refresh anytime and open the original conversation
- [x] **Typo Fixer** — Auto-fixes typos in page title and header (e.g., "nflsoj" → "NFLSOJ")
- [x] **Copy Code** — One-click code copying with visual feedback

Stay tuned for more features! 🚀

### CandyBar quotes

The sidebar defaults to the [CandyBar quote library](https://eletary.github.io/candybar/).
It displays a quote and its actual speaker, and links back to the full record. Individual
dialogue messages participate in the draw, while messages excluded by the library stay
excluded. Refreshing avoids immediately repeating the same CandyBar message.

Use the source selector to switch to the original Hitokoto service; the script remembers
your choice. CandyBar data comes from the library's public `quotes.json`, generated with
the website, and is downloaded once per page. The userscript only requests the two quote
hosts, without sending site cookies. Network failures can be retried with the refresh button.

## 📦 Installation

1. Install [Tampermonkey](https://www.tampermonkey.net) for your browser.
2. Click the link below to install the script:
   👉 **[Install extended-lyrio](https://github.com/Eletary/extended-lyrio/releases/latest/download/extended-lyrio.user.js)**

⭐ If you find this useful, consider giving it a star! It helps others discover the project.

## 🛠️ Development

```bash
npm install
npm test
npm run dev
npm run build
```

## 📄 License

ISC © Eletary
