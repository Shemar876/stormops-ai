# StormOps AI Jamaica

This package includes a working **frontend** and **backend** you can run locally in VS Code right away, and it is also prepared for **Azure deployment**.

## What works locally right now
- Dashboard with live Jamaica incident map
- Report Incident with **map-click pinning**
- **Real photo/video upload** with preview
- Route Planner with **OSRM live route line** + **Google Maps handoff**
- Equipment AI with **image-based + rule-based** recommendation flow
- Cleaner top menus for dashboard, incident reporting, route planning, and equipment tools
- Backend API for incidents and media

## Azure-ready backend support
The backend now supports two modes automatically:

### 1. Local mode
Used when you do **not** set `DATABASE_URL` or Azure Blob variables.
- incidents are stored in `server/data/incidents.json`
- uploads are stored in `server/uploads/`

### 2. Cloud mode
Used when you set:
- `DATABASE_URL`
- `AZURE_STORAGE_CONNECTION_STRING`
- `AZURE_STORAGE_CONTAINER`

Then the backend will:
- store incidents in **PostgreSQL**
- store uploaded media in **Azure Blob Storage**

## Folder structure
- `src/` → React frontend
- `server/` → Express backend
- `server/schema.sql` → PostgreSQL schema for Azure
- `server/.env.example` → backend environment variable template

## Run the frontend
Open one terminal in the project root:

```bash
npm install
npm run dev
```

The frontend runs on Vite, usually at:

```text
http://localhost:5173
```

## Run the backend
Open a second terminal in the `server` folder:

```bash
cd server
npm install
npm run dev
```

The backend runs on:

```text
http://localhost:4000
```

## Frontend environment variable
By default the frontend uses:

```text
http://localhost:4000/api
```

If you want to change that, create a `.env` file in the project root and add:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

For Azure, change it to:

```env
VITE_API_BASE_URL=https://YOUR_BACKEND.azurewebsites.net/api
```

## Backend environment variables
Copy `server/.env.example` to `server/.env` if you want local overrides or Azure-ready values.

Example:

```env
PORT=4000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=YOUR_ACCOUNT;AccountKey=YOUR_KEY;EndpointSuffix=core.windows.net
AZURE_STORAGE_CONTAINER=incident-media
```

## Backend endpoints
- `GET /api/health`
- `GET /api/config`
- `GET /api/incidents`
- `POST /api/incidents` (multipart form upload)
- `PATCH /api/incidents/:id/status`
- `POST /api/auth/login` (mock login)

## Deploying to Azure later
When you are ready:
- deploy frontend to **Azure Static Web Apps**
- deploy backend to **Azure App Service**
- create **Azure Database for PostgreSQL Flexible Server**
- create **Azure Blob Storage** container
- run `server/schema.sql` on PostgreSQL
- set backend environment variables in Azure

## Notes on what3words
This app keeps what3words as a **reference/share workflow**, not a required API dependency.

What works now:
- paste or type a what3words reference such as `dragon.supper.chose`
- open that reference directly on what3words.com
- store the reference alongside the incident
- use the built-in precision code and Google Maps pin links even without what3words API access
