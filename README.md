# Cupid’s Secret Vault

Front-end prototype (demo).

- `index.html`: page markup and inline SVG sprite
- `css/styles.css`: styles
- `css/animations.css`: falling hearts, floating art, sparkles, glow
- `js/script.js`: calendar, modals, mock cashier, countdown
- `assets/images/`: standalone SVG artwork (the page itself uses the inline sprite; edit both)

Run: open the folder in VS Code and open `index.html` with Live Server, or double-click it.

Before production: connect auth, calendar day, progress, winners, rewards and payments to the backend;
use server time; remove the “View as” switch; have compliance check bonus terms per market.

## Logic (settings at the top of js/script.js)
- Day comes from the date (1–28 Feb). `demoDay: null` and `showDemoSelect: false` for release.
- Streak = consecutive claimed days; a missed day resets it. Unlocked weekly rewards stay green.
- A day is claimed by a deposit of €40+ on that day. Tickets = 1 per claimed day.
- Code is LOVE + day number (sample). Real-date progress is stored in this browser only:
  the backend must own time, claims, tickets and codes.
