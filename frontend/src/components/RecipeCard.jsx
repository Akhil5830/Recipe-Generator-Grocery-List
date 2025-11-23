import React from 'react';

export default function RecipeCard({ recipe, onSelect, onSave }){
  return (
    <div style={{ border: '1px solid #ddd', borderRadius:8, overflow:'hidden', display:'flex', flexDirection:'column', minHeight:220 }}>
      <img src={recipe.thumbnail} alt={recipe.name} style={{ width:'100%', height:140, objectFit:'cover' }} />
      <div style={{ padding:8, flex:1 }}>
        <h3 style={{ margin: '0 0 8px 0' }}>{recipe.name}</h3>
        <div style={{ fontSize:13, color:'#666', marginBottom:8 }}>
          Missing: {recipe.missingIngredients.length}
        </div>
        <div style={{ marginTop:'auto', display:'flex', gap:8 }}>
          <button onClick={onSelect} style={{ padding:'6px 8px' }}>View</button>
          <button onClick={onSave} style={{ padding:'6px 8px' }}>Save</button>
        </div>
      </div>
    </div>
  );
}
