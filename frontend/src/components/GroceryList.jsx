import React from 'react';

export default function GroceryList({ provided = [], recipe }){
  if (!recipe) return <div>Select a recipe to see the grocery list of missing items.</div>;

  const missing = recipe.missingIngredients || [];
  return (
    <div>
      <div style={{ marginBottom:8 }}>
        <strong>{recipe.name}</strong>
        <div style={{ fontSize:13, color:'#666' }}>Provided: {provided.join(', ')}</div>
      </div>
      {missing.length === 0 ? (
        <div>All ingredients available — you can cook this!</div>
      ) : (
        <ul>
          {missing.map((m, i) => <li key={i}>{m}</li>)}
        </ul>
      )}
      <div style={{ marginTop:8 }}>
        <button onClick={() => { navigator.clipboard && navigator.clipboard.writeText(missing.join(', ')); alert('Copied list'); }}>
          Copy list
        </button>
      </div>
    </div>
  );
}

