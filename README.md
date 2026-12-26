# FileSure — Company Search

A responsive, client-side company directory built with HTML, CSS and vanilla JavaScript. The supplied CSV is loaded in the browser with Papa Parse. Fuse.js adds typo-tolerant company-name search.

## Features

- Search current company names and previous registered names.
- Search exact and partial company registration numbers (CINs).
- Exact, partial and approximate company-name matching.
- Filter by registered state and company status; both filters combine with AND logic.
- Distinguish similarly named companies using CIN, state, status, incorporation date and paid-up capital.
- Paginated results, clear/reset controls, empty and no-results states.
- Responsive layout and accessible form labels/status announcements.

## Run locally

Because the browser fetches the CSV file, open the project through a local web server (not by double-clicking `index.html`).

1. Extract the project ZIP.
2. Open the `filesure-company-search` folder in VS Code.
3. Install the **Live Server** extension if needed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Keep an internet connection available because Papa Parse, Fuse.js and the Inter font are loaded from CDNs.

## Project structure

```text
filesure-company-search/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── data/
    └── companies.csv
```

## Dataset

`data/companies.csv` is the supplied 600-record dataset. The application expects these columns:

- `company_number`
- `name`
- `old_name`
- `state`
- `incorporated`
- `status`
- `paid_up_capital_inr`

The website displays the supplied data; it does not independently verify company records against official registries.

## Search behaviour

Deterministic matching is used for exact/partial names and CINs. Fuse.js is used only for approximate name matches; CINs are never fuzzy-matched. Results are ranked with exact CIN and exact names ahead of partial and approximate matches. State and status filters are applied after search.

If Fuse.js cannot load, exact, partial and CIN search remain available; typo-tolerant search is unavailable until the library loads.

## Deployment

This is a static site and can be hosted on GitHub Pages. Keep `index.html`, `style.css`, `script.js` and the `data` folder in the published repository path. See GitHub Pages documentation for repository publishing settings.
