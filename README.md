# DordoiMap

**DordoiMap** is a digital map of Dordoi Market that helps users find shops, explore the market layout, plan routes, view shop pages, and communicate with sellers. The platform also includes a seller dashboard, customer support, and an AI assistant.

**Website:** https://dordoi-connect.onrender.com

## Project Structure

```text
frontend/   Website: React + Vite (pages, map, RU/EN/KG translations)
backend/    Server: Node.js without frameworks (API + website hosting)
database/  Data: shops, market zones, and support contacts
design/    Design: Figma links and screen images
```

## Main Components

| Component | Location | Description |
|---|---|---|
| Frontend | `frontend/src/pages/` | Website pages: Home, Map, Route, Catalog, Shop, and Seller Dashboard |
| Frontend | `frontend/src/components/MarketMap.jsx` | Map based on OpenStreetMap and Leaflet, with a custom layout of market rows and containers |
| Frontend | `frontend/src/map/` | Market layout, route search through passages, and user geolocation ("Where am I?") |
| Frontend | `frontend/src/i18n.jsx` | English and Kyrgyz translations |
| Backend | `backend/server.mjs` | API, search, AI assistant, photo uploads, and seller dashboard functionality |
| Database | `database/shops.json` | 20 shops collected by the team using 2GIS |
| Database | `database/zones.json` | Market zones and their locations on the map |
| Database | `database/support.json` | Customer support contacts |
| Database | `database/added-shops.json`, `database/uploads/` | Shops and photos submitted through the seller dashboard (created automatically) |

## API Endpoints

| Request | Description |
|---|---|
| `GET /api/bootstrap` | Returns zones, categories, shops, and support contacts in a single response |
| `GET /api/shops`, `GET /api/shops/:id` | Retrieves shop information |
| `GET /api/search?q=coat%20under%204000&gender=female&zone=evropa` | Searches for shops and products using filters |
| `GET /api/zones`, `GET /api/categories`, `GET /api/support` | Retrieves reference data |
| `POST /api/assistant` `{lang, messages:[{role,content}]}` | Returns an AI assistant response and related `shopIds` |
| `POST /api/shops`, `POST /api/shops/:id/products` | Handles seller dashboard operations |
| `POST /api/upload` `{data: "data:image/jpeg;base64,…"}` | Uploads a product photo and returns `{url}` |
| `GET /api/health` | Checks whether the server is running |

## AI Assistant

The AI assistant uses **Claude** when the `ANTHROPIC_API_KEY` environment variable is configured on the server.

If the API key is not configured, the assistant uses a basic search function based on the existing database.

## How to Run the Project

Install dependencies and build the frontend:

```bash
npm install
```

Start the application:

```bash
npm start
```

The website will be available at:

http://localhost:4173

### Frontend Development Mode

To work on the frontend during development, run the following commands in two separate terminal windows:

**Terminal 1 — Backend and application:**

```bash
npm start
```

**Terminal 2 — Frontend development server:**

```bash
npm run dev
```

The frontend development server will be available at:

http://localhost:5173

API requests to `/api` are automatically forwarded to the backend.
