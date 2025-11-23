import React, { useState } from 'react';

export default function IngredientInput({ onSearch }){
  const [text, setText] = useState('');

  function submit(e){
    e.preventDefault();
    const items = text.split(',').map(s => s.trim()).filter(Boolean);
    if (items.length === 0) return alert('Enter at least one ingredient (comma separated)');
    onSearch(items);
  }

  return (
    <form onSubmit={submit} style={{ display:'flex', gap:8 }}>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Enter ingredients (comma separated). e.g. egg, onion, tomato"
        style={{ flex:1, padding:8, fontSize:16 }}
      />
      <button style={{ padding: '8px 12px' }} type="submit">Find Recipes</button>
    </form>
  );
}
