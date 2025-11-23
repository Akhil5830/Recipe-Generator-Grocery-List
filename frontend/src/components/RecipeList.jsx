import React from 'react';
import RecipeCard from './RecipeCard';

export default function RecipeList({ results, onSelect, onSave }){
  if (!results || results.length === 0) return <div>No recipes found yet. Try searching with ingredients.</div>;
  return (
    <div style={{ display:'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap:12 }}>
      {results.map(r => (
        <RecipeCard key={r.mealId} recipe={r} onSelect={() => onSelect(r)} onSave={() => onSave(r)} />
      ))}
    </div>
  );
}
