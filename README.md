# Token Burn

A match-3 about setting money on fire. Burn AI tokens, stack subscription tiers, and explain the invoice to your CFO.

**[Play it](https://highestop.github.io/token-burn/)**

![Token Burn during a chain reaction](docs/assets/gameplay.png)

## What happens when you play

- **The wall burns.** An LLM streams text across the whole background. Every match sets it on fire, and your cursor is a lighter.
- **Tokens turn to ash.** Seven provider tokens burn away from the inside. Blasts shove the ones left standing.
- **Penny watches.** Your CFO is a piggy bank on a video call. The hotter it gets, the worse the call goes.
- **The till keeps printing.** Every match, plan and acquisition lands on the receipt.
- **Each plan burns a different colour.** Tier up and the flame changes with it.

## Game modes

| Mode | Goal | It ends when |
| --- | --- | --- |
| Classic | Burn as much as you can | No moves are left |
| Free trial | Beat a 60-second clock. Burning a `+5s` token adds five seconds | Time runs out. Every special token on the board goes off first |
| Auto-renew | Burn subscriptions as they climb one row per move. The number shows how many moves you have left | One climbs off the top |

Each mode keeps its own best score. In Free trial and Auto-renew, a board with no moves reshuffles instead of ending the game.

A how-to card opens before each mode. **Got it** closes it until your next visit, **Don't show again** turns it off for that mode, and the `?` button brings it back.

![The how-to card for Classic mode](docs/assets/how-to-play.png)

| Free trial | Auto-renew |
| --- | --- |
| ![Free trial mode](docs/assets/free-trial.png) | ![Auto-renew mode](docs/assets/auto-renew.png) |

## Subscription tiers

Burn more tokens in one match, get a bigger plan.

| Tokens in one match | Tier | Effect |
| --- | --- | --- |
| 4 | `PLUS` | Burns a 3 × 3 area |
| 5 | `PRO` | Burns the full row and column |
| 6 | `ULTRA` | Swap it with a token to buy out that provider. Swap two together to clear the board |
| 7 or more | `MAX` | Burns 3 rows and 3 columns |

A match is one connected group of the same token, in any shape: a line, an L, a T or a cross. Only lines of three or more count towards it. Tokens caught in a blast do not.

![The four tier tokens on the board](docs/assets/tiers.png)

![A MAX meltdown](docs/assets/detonation.png)

## Share the invoice

Press `S` to turn your run into a scorched receipt. Download it, copy the image, or copy it as text.

<img src="docs/assets/invoice.png" alt="Invoice for a finished run" width="360">

## Controls

- **Mouse or touch:** drag a token, or click two neighbours. You can queue the next move while the board settles.
- **Keyboard:** `H` hint, `S` invoice, `M` sound, `R` new game, `Esc` close.

## How it stays smooth

- The game is one HTML file, about 62 KB gzipped, with no network requests after it loads.
- WebGL draws each frame in two calls: one for the wall, one for every sprite.
- Sprites are drawn once at start-up. Particles reuse fixed arrays.
- If frames run long, the game lowers resolution and particle count on its own.
- `prefers-reduced-motion` turns off shake, flashes, ripples and slow motion.

## Development

Requires Node.js 20 or later. No packages to install.

```bash
node scripts/build.mjs
```

This builds `site/index.html` from `src/index.html`, inlines the fonts, and runs the match and detonation tests.

## Disclaimer

Token Burn is a parody created strictly for personal entertainment and non-commercial use. Brand names and logos belong to their respective owners. If any content infringes on your rights, please open an [issue](https://github.com/highestop/token-burn/issues) for prompt removal.

## Feedback and license

- Found a bug or have an idea? Open an [issue](https://github.com/highestop/token-burn/issues) using synthetic examples only. External pull requests are disabled.
- [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for logos and fonts.
