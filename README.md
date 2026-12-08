# Rate Card Pro

A freelancer's rate card, project calculator and invoice builder, written as a one-page agreement with numbered clauses.

![Rate Card Pro home page](public/readme/hero.png)

## What it does

- **Pasal 1, Tarif**: list your services and prices, hide the ones you quote per client.
- **Pasal 2, Kalkulator**: pick services, set quantities, add discount and PPN, save the result as a quote.
- **Pasal 3, Invoice**: turn a quote into an invoice, track draf / terkirim / lunas, export a PDF (jsPDF).

Data lives in `localStorage` through the zustand store in `src/lib/store.ts`. No accounts, no server, no payment collection.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production: `npm run build && npm start`.
