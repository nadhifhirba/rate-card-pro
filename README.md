# Rate Card Pro

Pricing workspace for Indonesian freelancers: build a rate card, price a project with
the cost calculator, and turn the quote into an invoice.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build && npm start`.

## Status

Prototype. Rate cards, quotes and invoices persist in `localStorage` through the zustand
store in `src/lib/store.ts`; clearing site data removes them. Invoice PDF export runs in
the browser with jsPDF and html2canvas, so the layout is a canvas capture rather than a
typeset document. No accounts, no server, no payment collection.
