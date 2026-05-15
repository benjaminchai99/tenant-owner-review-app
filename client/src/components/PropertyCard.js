import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiEye } from 'react-icons/fi';
import StarRating from './StarRating';

export default function PropertyCard({ property }) {
  const navigate = useNavigate();
  const photo = property.photos?.[0]?.url || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400';

  return (
    <div className="card card-clickable" onClick={() => navigate(`/property/${property._id}`)} style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ position: 'relative', height: 200, overflow: 'hidden' }}>
        <img src={photo} alt={property.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
          <span className="badge badge-primary">{property.propertyType}</span>
          {property.roomType && <span className="badge" style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--text)' }}>{property.roomType}</span>}
        </div>
        <div style={{ position: 'absolute', bottom: 10, right: 10 }}>
          <span style={{ background: 'var(--accent)', color: 'white', padding: '6px 12px', borderRadius: 100, fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
            RM {property.rental?.toLocaleString()}/mo
          </span>
        </div>
      </div>
      <div style={{ padding: '14px 16px' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {property.title}
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
          <FiMapPin size={13} />
          <span>{property.location?.area}, {property.location?.city}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <StarRating rating={Math.round(property.averageRating)} size={14} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {property.averageRating?.toFixed(1)} ({property.totalReviews})
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-light)' }}>
            <FiEye size={12} /> {property.views}
          </div>
        </div>
        {property.furnishing && (
          <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 100, background: 'var(--border-light)', color: 'var(--text-secondary)' }}>{property.furnishing}</span>
            {property.utilitiesIncluded && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 100, background: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}>Utilities Included</span>}
          </div>
        )}
      </div>
    </div>
  );
}
