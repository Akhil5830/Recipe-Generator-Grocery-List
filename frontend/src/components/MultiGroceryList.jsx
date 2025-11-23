import React from 'react';

export default function MultiGroceryList({ response }){
  if (!response) return null;
  const items = Array.isArray(response.items) ? response.items : [];
  const perMeal = Array.isArray(response.perMeal) ? response.perMeal : [];

  function copyAll(){
    const text = items.map(i => `${i.item} (${i.count})`).join(', ');
    if (navigator.clipboard) navigator.clipboard.writeText(text);
    alert('Copied combined grocery list');
  }

  return (
    <div>
      <div style={{ marginBottom:8 }}>
        <strong>Combined items</strong>
        <div style={{ fontSize:12, color:'#666' }}>From {perMeal.length} meals</div>
      </div>
      {items.length === 0 ? (
        <div>Nothing to buy — looks like your pantry covers it!</div>
      ) : (
        <ul style={{ maxHeight: 220, overflow:'auto', paddingLeft:18 }}>
          {items.map((it, idx) => (
            <li key={idx}>{it.item} <span style={{ color:'#888' }}>×{it.count}</span></li>
          ))}
        </ul>
      )}
      <div style={{ marginTop:8, display:'flex', gap:8 }}>
        <button onClick={copyAll}>Copy list</button>
      </div>
      {perMeal.length > 0 && (
        <div style={{ marginTop:12 }}>
          <details>
            <summary>Per-meal breakdown</summary>
            <div style={{ marginTop:8 }}>
              {perMeal.map((m, i) => (
                <div key={i} style={{ marginBottom:8 }}>
                  <strong>{m.name}</strong>
                  {(!m.missing || m.missing.length === 0) ? (
                    <div>All ingredients available</div>
                  ) : (
                    <ul style={{ marginTop:4, paddingLeft:18 }}>
                      {m.missing.map((x, j) => <li key={j}>{x}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

