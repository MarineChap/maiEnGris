# Sur les Traces de Dom — Mai en Gris

**[surlestracesdedom.fr](https://surlestracesdedom.fr)**

A tribute website honoring **Dominique Chaput** (1960–2024), trail runner from Taluyers, who passed away from glioblastoma — an aggressive form of brain cancer.

## What is this project?

*Sur les Traces de Dom* ("On Dom's Trails") is a solidarity running challenge held throughout the month of May, which is Brain Cancer Awareness Month (symbolized by the grey ribbon). Participants run any distance, anywhere, in Dominique's memory — every kilometer contributes to raising funds for brain cancer research.

The website tracks participants' runs, displays a live collective progression on Dom's trails, and celebrates the collective effort of everyone running in his honor.

## Tech stack

- **React** + Vite
- **Supabase** — database and real-time updates
- **French and English** — same components, `/` and `/en/`; both texts sit side by side in `tr(fr, en)` (`src/lib/lang.js`), race stories in `src/data/anecdotes.en.js`
- **GPX traces** — participant run routes rendered on an interactive map

## Running locally

```bash
npm install
npm run dev
```

## Live site

[surlestracesdedom.fr](https://surlestracesdedom.fr)
