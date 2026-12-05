# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person organizing their own finances in a locally run app.

## Product Purpose

Bring personal account balances, income, expenses, and recent transactions into one place. The first screen should make the current balance and monthly cash flow easy to understand.

## Positioning

A local personal-finance organizer that reads the user's own connected accounts through Pluggy's MeuPluggy personal connector. This project is not a multi-user or commercial service.

## Operating Context

The user reviews a web dashboard on their own device. The app currently runs through a small local Node.js server and has a clearly labeled demo mode.

## Capabilities and Constraints

- Current prototype: total balance, monthly inflows and outflows, category breakdown, connected-account balances, and recent transactions.
- Intended data source: Pluggy MeuPluggy. Its personal-use plan supports up to five connections and excludes commercial use. [Pluggy personal-use guide](https://v2.docs.pluggy.ai/pt/docs/guides/meu-pluggy-personal-use)
- Current project does not persist account data or transactions to disk.
- Pluggy credentials belong on the local server, not in browser code.
- The demo data is synthetic and must remain clearly labeled.
- Open-source licensing and wider distribution are undecided.

## Brand Commitments

The user wants a visual direction informed by Visor Finance, Piere on Google Play, Vercel, Resend, Linear, and Apple. These are references, not permission to copy their brands or assets. The interface should feel precise, composed, and polished while staying useful for daily finance review.

## Evidence on Hand

- Prototype source: `public/index.html`, `public/styles.css`, `public/app.js`.
- Demo-mode values in `public/app.js` are fictional.
- No real Pluggy account data has been connected or verified.

## Product Principles

- Make monthly cash flow understandable at a glance.
- Keep account and transaction data private to this local personal-use setup.
- Clearly distinguish real connected data from demo or incomplete data.
