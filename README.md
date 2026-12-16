# Project Zephyr — Public Live Demo

## Live Demo

**[Open the Project Zephyr Public Live Demo](https://bhuyanamitnishanka-debug.github.io/Project-Zephyr-Public-Demo/)**

This public repository hosts the complete static demonstration of Project Zephyr:

- Live search interface with private Cloudflare Worker integration
- Trilingual UI for Odia, Hindi, and English
- Interactive Three.js 3D CAD preview
- Prototype cost estimator
- Microsoft Word, Excel, and PowerPoint export helpers

The public demo contains no private source code or API credentials.

## Enable live AI search

The page can run in demo mode without any API key. To enable Gemini responses and Google Search grounding:

1. Deploy [`worker.js`](./worker.js) as a Cloudflare Worker.
2. In the Worker settings, add `GEMINI_API_KEY` as a **Secret**. Never put this value in this repository or the Pages site.
3. Optionally add `ALLOWED_ORIGIN` as a Worker variable if using a different Pages domain. Its default allows this site's origin.
4. Configure a Cloudflare rate limit for the Worker before making the endpoint public; the API key is private, but requests to a public Worker can still incur API usage.
5. In the live demo, paste the Worker HTTPS URL into **Private Cloudflare Worker URL** and choose **Save on this device**. The URL is kept in that browser's local storage; it is not committed to the repository.

The Worker restricts cross-origin browser calls to the demo origin and only forwards requests to the configured Gemini model. Its URL may be shared; the API key must remain a Cloudflare Secret. Responses may include Google Search grounding citations when requested by the demo.

The Worker URL can also be prefilled by adding `?worker=https%3A%2F%2Fyour-worker.your-subdomain.workers.dev` to the demo URL. This only provides the endpoint, never a secret.
