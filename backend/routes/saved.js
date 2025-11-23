const express = require('express');
const router = express.Router();
const Recipe = require('../models/Recipe');


router.get('/', async (req, res) => {
  const list = await Recipe.find().sort({ savedAt: -1 }).lean();
  res.json(list);
});

router.post('/', async (req, res) => {
  try {
    const data = req.body;
    if (!data.mealId) return res.status(400).json({ error: 'mealId required' });
    const doc = await Recipe.findOneAndUpdate(
      { mealId: data.mealId },
      { ...data, savedAt: new Date() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Rate a saved recipe (1-5). Aggregates into average and count.
router.patch('/:id/rating', async (req, res) => {
  try {
    const { rating } = req.body || {};
    const r = Number(rating);
    if (!Number.isFinite(r) || r < 1 || r > 5) {
      return res.status(400).json({ error: 'rating must be between 1 and 5' });
    }
    const doc = await Recipe.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    const newCount = (doc.ratingCount || 0) + 1;
    const newAvg = (((doc.ratingAvg || 0) * (doc.ratingCount || 0)) + r) / newCount;
    doc.ratingAvg = Number(newAvg.toFixed(2));
    doc.ratingCount = newCount;
    await doc.save();
    res.json(doc.toObject());
  } catch (err) {
    console.error('Rating error:', err && err.message ? err.message : err);
    res.status(500).json({ error: 'Server error' });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
