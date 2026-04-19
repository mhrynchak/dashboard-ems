# Dashboard New

EMS dashboard focused on plant monitoring first, with room for future EMS modules.

## Stack

- Next.js 15
- React 19
- Tailwind CSS 4
- MongoDB native driver
- Recharts

## Environment

Create `.env.local` with:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=dashboard_new
```

If MongoDB is not configured, the app falls back to an in-memory seeded repository for local UI development.

## Scripts

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the dashboard.

## Current Scope

- Plant overview
- Device fleet monitoring
- Site history charts
- Alerts and stale data visibility
- Future EMS modules rendered as unavailable until telemetry exists

## Ingest Endpoints

- `POST /api/site-overview`
- `POST /api/devices`
- `POST /api/site-history`
- `POST /api/alerts`

## Docker Deploy

For image-based deployment, use the root-level compose file:

```bash
cp .env.deploy.example .env.deploy
docker compose --env-file .env.deploy -f docker-compose.deploy.yml pull
docker compose --env-file .env.deploy -f docker-compose.deploy.yml up -d
```

Expected images:

- `${REGISTRY}/${IMAGE_NAMESPACE}/ems-dashboard:${IMAGE_TAG}`
- `${REGISTRY}/${IMAGE_NAMESPACE}/ems-driver:${IMAGE_TAG}`
- `${REGISTRY}/${IMAGE_NAMESPACE}/ems-inverter-sim:${IMAGE_TAG}`
