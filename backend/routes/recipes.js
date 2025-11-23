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


function uniq(a){ return Array.from(new Set(a)); }

router.post('/search', async (req, res) => {
  try {
    const input = Array.isArray(req.body.ingredients) ? req.body.ingredients : [];
    const provided = input.map(i => i.trim().toLowerCase()).filter(Boolean);
    if (!provided.length) return res.status(400).json({ error: 'Provide ingredients array' });

    
    const foundIds = new Set();

    for (const ing of provided) {
      try {
        const r = await axios.get(`${THEMEALDB_BASE}/${KEY}/filter.php`, { params: { i: ing }});
        const meals = r.data.meals;
        if (meals) meals.forEach(m => foundIds.add(m.idMeal));
      } catch(err) {
        console.error('[THEMEALDB] filter error for', ing, err && err.message ? err.message : err);
      }
    }

    
    if (foundIds.size === 0) {
      
      for (const ing of provided) {
        try {
          const r = await axios.get(`${THEMEALDB_BASE}/${KEY}/search.php`, { params: { s: ing }});
          const meals = r.data.meals;
          if (meals) meals.forEach(m => foundIds.add(m.idMeal));
        } catch(err) {
          console.error('[THEMEALDB] search error for', ing, err && err.message ? err.message : err);
        }
      }
    }

   
    const ids = Array.from(foundIds).slice(0, 30);
    const fullMeals = [];
    for (const id of ids) {
      try {
        const r = await axios.get(`${THEMEALDB_BASE}/${KEY}/lookup.php`, { params: { i: id }});
        if (r.data.meals && r.data.meals[0]) {
          fullMeals.push(r.data.meals[0]);
        }
      } catch(err) {
        console.error('[THEMEALDB] lookup error for id', id, err && err.message ? err.message : err);
      }
    }

    const results = fullMeals.map(meal => {
      const mealIngredients = extractIngredients(meal);
      const missing = mealIngredients.filter(mi => !provided.includes(mi));
  
      return {
        mealId: meal.idMeal,
        name: meal.strMeal,
        thumbnail: meal.strMealThumb,
        instructions: meal.strInstructions,
        source: meal.strSource || meal.strYoutube || '',
        ingredients: mealIngredients,
        missingIngredients: uniq(missing)
      };
    });


    results.sort((a,b) => a.missingIngredients.length - b.missingIngredients.length);

    res.json({ provided, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
