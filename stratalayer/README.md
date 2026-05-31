# StrataLayer Core Gateway Engine

StrataLayer Core Gateway Engine is an open-source Next.js application that simulates a zero-egress telemetry minimization workflow. It provides a polished landing page, an operational dashboard, and a serverless API that normalizes telemetry payloads, compresses them with gzip, and returns savings metrics.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Open Source](https://img.shields.io/badge/Status-Open%20Source-606C38?style=flat-square)](LICENSE)

## What it does

- Accepts bloated JSON telemetry payloads through a serverless endpoint
- Normalizes nested payloads by removing empty objects, duplicate noise, and excess whitespace
- Compresses the cleaned payload with gzip
- Returns byte savings, compression ratio, and edge latency metrics
- Shows the result in a beige analytics dashboard for quick review

## Architecture

The project is built as a small Next.js App Router application with three layers:

1. Landing page - the root route explains the product and points users into the dashboard
2. Dashboard - the /dashboard route contains the ingestion simulator and live metrics panel
3. API layer - the /api/v1/telemetry/compress route performs validation, normalization, and compression

### Framework stack

- Next.js 14 App Router
- React 18
- Node.js runtime for the API route
- Native gzip compression via Node.js zlib
- Plain CSS for the warm beige UI system

### Key files

- [app/page.js](app/page.js) - landing page
- [app/dashboard/page.js](app/dashboard/page.js) - telemetry dashboard
- [app/api/v1/telemetry/compress/route.js](app/api/v1/telemetry/compress/route.js) - compression endpoint
- [lib/telemetry.js](lib/telemetry.js) - payload normalization and metric generation
- [app/globals.css](app/globals.css) - shared styling

### Architecture diagram

```mermaid
flowchart LR
	U[User] --> L[/Landing page\napp/page.js/]
	L --> D[/Dashboard\napp/dashboard/page.js/]
	D --> A[/API route\napp/api/v1/telemetry/compress/route.js/]
	A --> T[Telemetry logic\nlib/telemetry.js]
	T --> Z[(gzip compression)]
	Z --> R[Metrics response]
	R --> D
```

## How to use it

### Run locally

```bash
npm install
npm run dev
```

Then open:

- http://localhost:3000 for the landing page
- http://localhost:3000/dashboard for the dashboard

### Use the dashboard

1. Open the dashboard page
2. Edit the mock telemetry payload in the left panel
3. Click Trigger Ingestion Optimization Loop
4. Read the updated metrics on the right

### Test the API

```bash
npm run test:api
```

That script sends a valid POST request, confirms the 405 response for GET, and prints the returned metrics.

### Endpoint

`POST /api/v1/telemetry/compress`

Required JSON fields:

- `client_id`
- `environment`
- `timestamp`
- `telemetry_stream`

## Open source

This project is open source and licensed under the MIT License. See [LICENSE](LICENSE) for the full text.

## Project structure

```text
app/
	page.js                landing page
	dashboard/page.js      dashboard UI
	api/v1/telemetry/...    compression API
lib/
	telemetry.js           normalization and gzip logic
scripts/
	test-api.mjs           API test harness
```

## Notes

- The app uses the Node.js runtime for compression so it can access zlib directly
- The dashboard is intentionally stateless; it only sends and displays the current payload
- The UI is designed around a warm beige palette to match the product spec
