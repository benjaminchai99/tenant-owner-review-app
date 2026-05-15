import React from 'react';
import StarRating from './StarRating';
import { FiThumbsUp, FiCheckCircle } from 'react-icons/fi';
import { format } from 'date-fns';

export default function ReviewCard({ review, onHelpful, currentUserId }) {
  const reviewer = review.reviewer;
  const isHelpful = review.helpfulVotes?.includes(currentUserId);

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%', overflow: 'hidden',
            background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 700, color: 'var(--primary)'
          }}>
            {reviewer?.avatar ? (
              <img src={reviewer.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              reviewer?.name?.[0]?.toUpperCase()
            )}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{reviewer?.name || 'Anonymous'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {review.createdAt && format(new Date(review.createdAt), 'dd MMM yyyy')}
              {review.isVerified && (
                <span style={{ color: 'var(--success)', marginLeft: 8 }}>
                  <FiCheckCircle size={12} style={{ verticalAlign: -1 }} /> Verified Stay
                </span>
              )}
            </div>
          </div>
        </div>
        <StarRating rating={review.overallRating} size={14} />
      </div>

      <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{review.title}</h4>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>{review.content}</p>

      {/* Sub-ratings */}
      {review.propertyRatings && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12, padding: '12px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)' }}>
          {Object.entries(review.propertyRatings).filter(([, v]) => v).map(([key, val]) => (
            <div key={key} style={{ fontSize: 12 }}>
              <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}: </span>
              <span style={{ fontWeight: 600 }}>{val}/5</span>
            </div>
          ))}
        </div>
      )}

      {review.tenantRatings && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12, padding: '12px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)' }}>
          {Object.entries(review.tenantRatings).filter(([k, v]) => v !== undefined && k !== 'wouldRentAgain').map(([key, val]) => (
            <div key={key} style={{ fontSize: 12 }}>
              <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}: </span>
              <span style={{ fontWeight: 600 }}>{val}/5</span>
            </div>
          ))}
          {review.tenantRatings.wouldRentAgain !== undefined && (
            <div style={{ fontSize: 12 }}>
              <span style={{ color: review.tenantRatings.wouldRentAgain ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                {review.tenantRatings.wouldRentAgain ? '✓ Would rent again' : '✗ Would not rent again'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Owner response */}
      {review.response?.content && (
        <div style={{ padding: '12px 16px', background: 'rgba(37,99,235,0.04)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)', marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)', marginBottom: 4 }}>Owner Response</div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{review.response.content}</p>
        </div>
      )}

      <button onClick={() => onHelpful?.(review._id)} style={{
        display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'none',
        fontSize: 13, color: isHelpful ? 'var(--primary)' : 'var(--text-light)', cursor: 'pointer'
      }}>
        <FiThumbsUp size={14} /> Helpful ({review.helpfulVotes?.length || 0})
      </button>
    </div>
  );
}
