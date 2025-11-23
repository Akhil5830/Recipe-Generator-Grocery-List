const express = require('express');
const axios = require('axios');
const router = express.Router();

const THEMEALDB_BASE = 'https://www.themealdb.com/api/json/v1';
const KEY = process.env.THEMEALDB_API_KEY || '1';

function extractIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    if (ing && ing.trim()) list.push(ing.trim().toLowerCase());
  }
  return list;
}

// Generate a grocery list across multipl   e meals based on provided pantry items
// Body: { provided: string[], mealIds: string[] }
router.post('/generate', async (req, res) => {
  try {
    const provided = Array.isArray(req.body.provided) ? req.body.provided.map(s => String(s).trim().toLowerCase()).filter(Boolean) : [];
    const mealIds = Array.isArray(req.body.mealIds) ? req.body.mealIds.map(s => String(s).trim()).filter(Boolean) : [];
    if (mealIds.length === 0) return res.status(400).json({ error: 'mealIds array required' });

    const meals = [];
    for (const id of mealIds) {
      try {
        const r = await axios.get(`${THEMEALDB_BASE}/${KEY}/lookup.php`, { params: { i: id }});
        if (r.data.meals && r.data.meals[0]) meals.push(r.data.meals[0]);
      } catch (err) {
        console.error('[GROCERY] lookup error', id, err && err.message ? err.message : err);
      }
    }

    const allMissing = {};
    const perMeal = [];
    for (const meal of meals) {
      const ings = extractIngredients(meal);
      const missing = ings.filter(i => !provided.includes(i));
      perMeal.push({ mealId: meal.idMeal, name: meal.strMeal, missing });
      for (const m of missing) {
        allMissing[m] = (allMissing[m] || 0) + 1;
      }
    }

    const aggregate = Object.entries(allMissing).map(([item, count]) => ({ item, count })).sort((a,b) => b.count - a.count || a.item.localeCompare(b.item));

    res.json({ provided, mealIds, items: aggregate, perMeal });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
