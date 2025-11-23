import React from 'react';

export default function StarRating({ value = 0, count = 0, onRate }){
  const stars = [1,2,3,4,5];
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div>
        {stars.map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onRate && onRate(n)}
            title={`Rate ${n}`}
            style={{
              padding:'2px 4px',
              background:'transparent',
              border:'none',
              cursor:'pointer',
              fontSize:18,
              color: n <= Math.round(value) ? '#f5b301' : '#aaa'
            }}
          >
            ★
          </button>
        ))}
      </div>
      <span style={{ fontSize:12, color:'#666' }}>{value ? value.toFixed(1) : '0.0'} ({count || 0})</span>
    </div>
  );
}
