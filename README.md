# Home Ledger — best household budget site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zakariyasync-hash/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zakariyasync-hash/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Home Ledger** is the Rivera household's monthly budget, as a working site that runs offline from static files in `app/` — no network, no build step, no accounts. Open `app/index.html` in a desktop browser or on a phone and it works.

## What it does

- **Dashboard** — November 2026 at a glance: income $5,850, spending, savings and what's left, the 50/30/20 split, where the money went, bills still to pay and recent transactions.
- **Budget** — every category with a planned amount you can edit and save, planned vs actual, and a 50/30/20 check against income.
- **Transactions** — all 43 November transactions with search, category and type filters, add/edit-free entry with validation, delete, a running net balance and CSV download.
- **Bills** — ten recurring bills and subscriptions with due dates, autopay flags and a mark-paid toggle; the gym membership is the one bill still unpaid.
- **Goals** — four savings goals (emergency fund, family holiday, new car, Christmas) with progress, a monthly amount that keeps each on schedule, add-money and add-a-goal forms.
- **Reports** — six months of spending as a bar chart and table, November spending by category, and insights computed from the data (over-plan categories, savings rate, cheapest month).

All figures are invented sample data for the demo household, stored only in the browser's local storage — edits and added transactions survive a reload, and **Reset demo data** in the header restores the original month. Nothing is sent anywhere.

## Run it

```sh
# Open app/index.html directly in a browser, or serve app/ at http://localhost:8080
python3 -m http.server 8080 --directory app
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library (`vendor/makefun-frontend.ts`, unchanged).

## Screenshots

`shots.json` lists the four screenshots in `screenshots/`: the dashboard and budget pages on desktop (1280×800), the transactions page on desktop, and the dashboard on a phone (390×844).

---

<sub>Entered on [make.fun](https://make.fun/?ref=bj9tq8zt&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
