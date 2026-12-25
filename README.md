# Token Burn

**AI Subscription Tier Match-3 & Billing Simulator — zero dependencies, single static HTML file, 60–120fps Canvas & Web Audio synth.**

**[Play Live on GitHub Pages](https://highestop.github.io/token-burn/)**

![Token Burn main gameplay](docs/assets/gameplay.png)

## Highlights

- **Pure Static & Ultra-Light**: Single self-contained `site/index.html` (~23 KB gzipped) with zero external images, audio files, or runtime frameworks.
- **7 AI Hardware Chips**: High-contrast anodized silicon chips rendered procedurally to HiDPI offscreen sprites (`Grok`, `Anthropic`, `Hugging Face`, `NVIDIA`, `DeepSeek`, `Gemini`, `OpenAI`).
- **Subscription Tier Combos**: Match 4, L/T, 5, or 6+ chips to forge `PLUS`, `PRO`, `ULTRA`, and `MAX` tier modules with chained explosions and synthesized Web Audio effects.
- **Monthly API Invoice Share**: Generate a high-DPI PNG billing receipt (or plain-text summary) of your run with itemized tier usage, liquidation share bar, and investor verdict stamp.

## Subscription Tiers & Effects

| Match Pattern | Tier | Price Tag | Effect |
| --- | --- | --- | --- |
| 4 in a row | `PLUS` | `$20` | 3 × 3 rate-limit burst with thermal shockwave |
| L / T match | `PRO` | `$200` | Full row and column deep-research laser scan |
| 5 in a row | `ULTRA` | `∞` | Swap with any AI chip to liquidate every chip of that provider (or swap two `ULTRA` cards for a full-board `AGI MONOPOLY`) |
| 6+ in a row | `MAX` | `GPU` | 3-row × 3-column data-center meltdown cross blast |

### Tier Chips on Board (`PLUS` · `PRO` · `ULTRA` · `MAX`)

![Subscription tier chips on board](docs/assets/tiers.png)

### Chain Detonation Spectacle

![Chain detonation spectacle](docs/assets/detonation.png)

## Monthly API Invoice Share

Press **`S`** or click **`Share Invoice`** anytime (or when you hit `HTTP 429 · Rate Limited`) to export a shareable billing receipt card as a PNG image, copy it to your clipboard, or copy a text receipt.

![Monthly API Invoice share modal](docs/assets/invoice.png)

## Controls

- **Mouse / Touch**: Click two adjacent chips or drag directly in any cardinal direction (with 1-move pre-input buffering).
- **Keyboard**: `H` Hint · `R` Reset · `S` Share Invoice · `M` Toggle Synth Audio · `Esc` Clear selection / close modal.

## Local Development

Requires Node.js 20+ (no external packages needed):

```bash
node scripts/build.mjs
```

This builds `site/index.html` from `src/index.html` and runs the core match and detonation unit tests. Open `site/index.html` directly or serve `site/` with any static file server.

## Disclaimer

Token Burn is a non-commercial parody game created for entertainment. Referenced AI brand names and stylized emblems belong to their respective owners and are used purely for satirical homage.

## Feedback & License

- Found a bug or have an idea? Open an [Issue](https://github.com/highestop/token-burn/issues) using synthetic examples only. External pull requests are disabled.
- Licensed under the [MIT License](LICENSE).
