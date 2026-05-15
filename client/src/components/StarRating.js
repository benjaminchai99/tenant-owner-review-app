import React from 'react';
import { FiStar } from 'react-icons/fi';

export default function StarRating({ rating, size = 16, interactive = false, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <FiStar
          key={i}
          size={size}
          fill={i <= rating ? '#f59e0b' : 'none'}
          color={i <= rating ? '#f59e0b' : '#cbd5e1'}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          onClick={() => interactive && onChange?.(i)}
        />
      ))}
    </div>
  );
}
