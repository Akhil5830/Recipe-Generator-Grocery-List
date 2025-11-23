import React, { useState, useEffect } from 'react';
import './App.css';
import IngredientInput from './components/IngredientInput';
import RecipeList from './components/RecipeList';
import GroceryList from './components/GroceryList';
import MultiGroceryList from './components/MultiGroceryList';
import StarRating from './components/StarRating';
import api from './api';

export default function App(){
  const [provided, setProvided] = useState([]);
  const [results, setResults] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [saved, setSaved] = useState([]);
  const [selectedSavedIds, setSelectedSavedIds] = useState([]);
  const [aggregate, setAggregate] = useState(null);
  const [dark, setDark] = useState(() => {
    const v = localStorage.getItem('theme');
    return v ? v === 'dark' : false;
  });

  useEffect(()=> {
    fetchSaved();
  },[]);

  useEffect(() => {
    const theme = dark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [dark]);

  async function fetchSaved(){
    try {
      const r = await api.get('/saved');
      setSaved(r.data || []);
    } catch(e){ console.error(e); }
  }

  async function onSearch(ingredients){
    setProvided(ingredients);
    setResults([]);
    setSelectedRecipe(null);
    try {
      const r = await api.post('/recipes/search', { ingredients });
      setResults(r.data.results || []);
    } catch(e){ console.error(e); alert('Search failed'); }
  }

  async function onSaveRecipe(recipe){
    try {
      const r = await api.post('/saved', {
        mealId: recipe.mealId,
        name: recipe.name,
        thumbnail: recipe.thumbnail,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        source: recipe.source || ''
      });
      setSaved(prev => [r.data, ...prev]);
      alert('Saved');
    } catch(e){ console.error(e); alert('Save failed'); }
  }

  function toggleSavedSelection(id){
    setSelectedSavedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  async function rateSaved(id, rating){
    try {
      const r = await api.patch(`/saved/${id}/rating`, { rating });
      setSaved(prev => prev.map(s => s._id === id ? r.data : s));
    } catch(e){ console.error(e); alert('Rating failed'); }
  }

  async function generateGrocery(){
    try {
      const mealIds = saved.filter(s => selectedSavedIds.includes(s._id)).map(s => s.mealId);
      if (mealIds.length === 0) return alert('Select at least one saved recipe.');
      const r = await api.post('/grocery/generate', { provided, mealIds });
      setAggregate(r.data);
    } catch(e){ console.error(e); alert('Grocery list generation failed'); }
  }

  return (
    <div className={dark ? 'dark' : ''} style={{ fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 1100, margin: '0 auto'}}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <h1 style={{ margin: 0 }}>Recipe Generator + Grocery List</h1>
        <button onClick={() => setDark(d => !d)}>{dark ? 'Light Mode' : 'Dark Mode'}</button>
      </div>
      <IngredientInput onSearch={onSearch} />
      <div style={{ display:'flex', gap:16, marginTop:16, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <h2>Recipes</h2>
          <RecipeList results={results} onSelect={setSelectedRecipe} onSave={onSaveRecipe} />
        </div>
        <div style={{ width: 360 }}>
          <h2>Grocery List</h2>
          <GroceryList provided={provided} recipe={selectedRecipe} />
          <hr />
          <h3>Saved Recipes</h3>
          {saved.length === 0 ? <div>No saved recipes</div> : (
            <div>
              {saved.map(s => (
                <div key={s._id} style={{ marginBottom:8, borderBottom: '1px solid #eee', paddingBottom:8, display:'flex', gap:8 }}>
                  <input type="checkbox" checked={selectedSavedIds.includes(s._id)} onChange={() => toggleSavedSelection(s._id)} />
                  <div style={{ flex:1 }}>
                    <strong>{s.name}</strong>
                    <div>
                      <StarRating value={s.ratingAvg || 0} count={s.ratingCount || 0} onRate={(r) => rateSaved(s._id, r)} />
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ display:'flex', gap:8, marginTop:8 }}>
                <button onClick={generateGrocery}>Generate Grocery List</button>
                <button onClick={() => setAggregate(null)} disabled={!aggregate}>Clear</button>
              </div>
            </div>
          )}
          {aggregate && (
            <div style={{ marginTop:12 }}>
              <MultiGroceryList response={aggregate} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
