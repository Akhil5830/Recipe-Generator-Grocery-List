# Recipe Generator + Grocery List

Generate recipes from available ingredients and create grocery lists for meals. This project includes a Node/Express backend and a React (Vite) frontend.

## Features
- Ingredient input UI to search recipes by ingredients
- Recipe suggestions via TheMealDB API
- Save recipes to MongoDB
- Rate saved recipes (1-5), with aggregated average and count
- Create grocery lists for one recipe or multiple saved recipes (combined list with counts)
- Manual dark/light mode toggle

## Prerequisites
- Node.js 18+
- MongoDB running locally or a connection string

## Setup

1) Backend
- Create `backend/.env` and set:
```
MONGO_URI=mongodb://localhost:27017/recipe_generator
# Optional, TheMealDB works with key "1" by default
THEMEALDB_API_KEY=1
PORT=5000
```
- Install and start:
```powershell
# from repo root
cd .\backend
npm install
npm run dev
```
The server will listen on http://localhost:5000.

2) Frontend
```powershell
# in another terminal from repo root
cd .\frontend
npm install
npm run dev
```
Open the printed local URL (typically http://localhost:5173). The frontend expects the backend at http://localhost:5000.

## API (Backend)
- POST /api/recipes/search { ingredients: string[] }
  - Returns recipes with missingIngredients based on provided items
- GET /api/saved
  - List saved recipes
- POST /api/saved
  - Upsert a recipe by mealId
- PATCH /api/saved/:id/rating { rating: 1..5 }
  - Updates aggregated rating for a saved recipe
- POST /api/grocery/generate { provided: string[], mealIds: string[] }
  - Aggregates missing items across provided meals; returns combined list and per-meal breakdown

## Notes
- TheMealDB public key `1` is used by default; you can supply your own via env.
- CORS is open in development. For production, restrict origins.
- If MongoDB is unavailable, the server logs an error but remains up for non-DB routes.

## Troubleshooting
- If the frontend cannot reach the backend, confirm the backend is on port 5000 and not blocked by a firewall.
- Ensure MongoDB is running and `MONGO_URI` is correct for save/rate features.
