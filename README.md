# LinkForge

A polished, responsive URL-shortening workspace built with vanilla JavaScript and Vite. Create short links, copy them in one click, search your link library, and keep a lightweight history in your browser.

## Features

- Shorten valid HTTP and HTTPS URLs using the is.gd public shortening API.
- Copy short links with one click.
- Save and search recent links in browser local storage.
- View link, daily creation, and unique-domain counts.
- Remove individual links or clear local history.
- Responsive dark interface for desktop and mobile.

## Getting started

Requirements: Node.js 18 or newer.

```bash
git clone https://github.com/naitiksinghnegi/LinkForge.git
cd LinkForge
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Privacy and limitations

LinkForge sends the destination URL to the is.gd service to create a short link. The service may process or retain submitted URLs under its own policies. Your recent-link history is stored in this browser's local storage; it is not synced to an account or server. Clearing browser storage removes that local history.

This project does not host its own redirect domain or backend. Short links are issued by is.gd, so their availability and redirect behavior depend on that third-party service.

## License

MIT