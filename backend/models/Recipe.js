const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema({
  mealId: { type: String, required: true, unique: true },
  name: String,
  instructions: String,
  thumbnail: String,
  ingredients: [String],
  source: String,
  // Simple rating system without auth: store aggregated rating and count
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  savedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Recipe', RecipeSchema);
