import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMessageSquare, FiStar, FiHome } from 'react-icons/fi';
import { format } from 'date-fns';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

export default function MyRequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/requests/tenant')
      .then(res => setRequests(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusColors = { pending: '#f59e0b', accepted: '#10b981', rejected: '#ef4444', cancelled: '#94a3b8', completed: '#3b82f6' };
  const statusMessages = {
    pending: 'Your request is under review by the owner',
    accepted: 'Congratulations! Your request was accepted. You can now chat with the owner.',
    rejected: 'This request was not accepted. Keep looking!',
    completed: 'This tenancy has been completed',
    cancelled: 'This request was cancelled',
  };

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>My Rental Requests</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Track all your submitted rental requests</p>

        {loading ? (
          <div>{[1, 2, 3].map(i => <div key={i} className="card skeleton" style={{ height: 120, marginBottom: 16 }} />)}</div>
        ) : requests.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <FiHome size={40} color="var(--text-light)" />
            <h3 style={{ marginTop: 16, marginBottom: 8 }}>No requests yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Browse properties and submit requests to owners</p>
            <Link to="/search" className="btn btn-primary">Browse Properties</Link>
          </div>
        ) : (
          requests.map(req => (
            <div key={req._id} className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 16 }}>
                {req.property?.photos?.[0]?.url && (
                  <img src={req.property.photos[0].url} alt="" style={{ width: 100, height: 80, borderRadius: 'var(--radius-sm)', objectFit: 'cover', flexShrink: 0 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 2, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {req.property?.title}
                      </h3>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        RM {req.property?.rental?.toLocaleString()}/mo · {req.property?.location?.area}
                      </div>
                    </div>
                    <span className="badge" style={{ background: statusColors[req.status] + '20', color: statusColors[req.status], textTransform: 'capitalize', flexShrink: 0 }}>
                      {req.status}
                    </span>
                  </div>

                  <p style={{ fontSize: 13, color: statusColors[req.status], fontWeight: 500, marginBottom: 8 }}>
                    {statusMessages[req.status]}
                  </p>

                  <div style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 12 }}>
                    Applied: {format(new Date(req.createdAt), 'dd MMM yyyy')}
                    {req.moveInDate && ` · Move-in: ${format(new Date(req.moveInDate), 'dd MMM yyyy')}`}
                    {req.rentalPeriod && ` · ${req.rentalPeriod}`}
                  </div>

                  {req.owner && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, padding: '8px 12px', background: 'var(--bg)', borderRadius: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>Owner: {req.owner.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <StarRating rating={Math.round(req.owner.averageRating || 0)} size={11} />
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{req.owner.averageRating?.toFixed(1) || 'New'}</span>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/property/${req.property?._id}`} className="btn btn-outline btn-sm">View Property</Link>
                    {req.status === 'accepted' && (
                      <button onClick={() => navigate('/dashboard/chat')} className="btn btn-primary btn-sm">
                        <FiMessageSquare size={13} /> Chat with Owner
                      </button>
                    )}
                    {req.status === 'completed' && !req.tenantReviewWritten && (
                      <Link to={`/write-review/${req._id}`} className="btn btn-outline btn-sm">
                        <FiStar size={13} /> Write Review
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
