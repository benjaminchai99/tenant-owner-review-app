import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheck, FiX, FiUser, FiStar, FiMessageSquare, FiFilter } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

export default function RequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [tenantReviews, setTenantReviews] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, [filter]); // eslint-disable-line

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests/owner', { params: { status: filter } });
      setRequests(res.data);
    } catch { toast.error('Failed to load requests'); }
    setLoading(false);
  };

  const handleRespond = async (requestId, status) => {
    try {
      await api.put(`/requests/${requestId}/respond`, { status });
      toast.success(status === 'accepted' ? 'Request accepted! Chat room created.' : 'Request declined.');
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const viewTenant = async (tenant) => {
    setSelectedTenant(tenant);
    try {
      const res = await api.get(`/reviews/user/${tenant._id}`);
      setTenantReviews(res.data);
    } catch { setTenantReviews([]); }
  };

  const statusColors = { pending: '#f59e0b', accepted: '#10b981', rejected: '#ef4444', cancelled: '#94a3b8', completed: '#3b82f6' };

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container">
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Rental Requests</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Review tenant applications and accept or decline them</p>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
          {['pending', 'accepted', 'rejected', 'completed'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding: '8px 20px', border: 'none', background: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: filter === s ? 700 : 400,
                color: filter === s ? 'var(--primary)' : 'var(--text-secondary)',
                borderBottom: filter === s ? '2px solid var(--primary)' : '2px solid transparent',
                textTransform: 'capitalize', marginBottom: -1
              }}>
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div>{[1, 2, 3].map(i => <div key={i} className="card skeleton" style={{ height: 120, marginBottom: 16 }} />)}</div>
        ) : requests.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <FiUser size={40} color="var(--text-light)" />
            <h3 style={{ marginTop: 16, marginBottom: 8 }}>No {filter} requests</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              {filter === 'pending' ? 'New requests from tenants will appear here' : `No ${filter} requests found`}
            </p>
          </div>
        ) : (
          <div>
            {requests.map(req => {
              const tenant = req.tenant;
              const tp = tenant?.tenantProfile;
              return (
                <div key={req._id} className="card" style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {/* Tenant info */}
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
                          {tenant?.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15 }}>{tenant?.name}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <StarRating rating={Math.round(tenant?.averageRating || 0)} size={12} />
                            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                              {tenant?.averageRating?.toFixed(1) || 'New'} ({tenant?.totalReviews || 0} reviews)
                            </span>
                          </div>
                        </div>
                        <span className="badge" style={{ marginLeft: 'auto', background: statusColors[req.status] + '20', color: statusColors[req.status], textTransform: 'capitalize' }}>
                          {req.status}
                        </span>
                      </div>

                      {/* Tenant profile snippets */}
                      {tp && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                          {tp.gender && <span className="badge" style={{ background: 'var(--bg)', color: 'var(--text-secondary)', fontSize: 12 }}>{tp.gender}</span>}
                          {tp.race && <span className="badge" style={{ background: 'var(--bg)', color: 'var(--text-secondary)', fontSize: 12 }}>{tp.race}</span>}
                          {tp.occupation && <span className="badge" style={{ background: 'var(--bg)', color: 'var(--text-secondary)', fontSize: 12 }}>{tp.occupation}</span>}
                          {tp.budget && <span className="badge badge-primary" style={{ fontSize: 12 }}>Budget: RM {tp.budget}</span>}
                          {tp.smokingStatus ? <span className="badge badge-danger" style={{ fontSize: 12 }}>Smoker</span> : <span className="badge badge-success" style={{ fontSize: 12 }}>Non-smoker</span>}
                          {tp.petOwner && <span className="badge badge-warning" style={{ fontSize: 12 }}>Has pets</span>}
                        </div>
                      )}

                      {/* Property & request details */}
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
                        <strong style={{ color: 'var(--text)' }}>Property:</strong> {req.property?.title}
                      </div>
                      {req.message && (
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '8px 12px', background: 'var(--bg)', borderRadius: 8, marginBottom: 8, fontStyle: 'italic' }}>
                          "{req.message}"
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-light)' }}>
                        {req.moveInDate && <span>Move-in: {format(new Date(req.moveInDate), 'dd MMM yyyy')}</span>}
                        {req.rentalPeriod && <span>Period: {req.rentalPeriod}</span>}
                        <span>Applied: {format(new Date(req.createdAt), 'dd MMM yyyy')}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
                      <button onClick={() => viewTenant(tenant)} className="btn btn-outline btn-sm">
                        <FiUser size={13} /> View Profile
                      </button>
                      {req.status === 'pending' && (
                        <>
                          <button onClick={() => handleRespond(req._id, 'accepted')} className="btn btn-success btn-sm">
                            <FiCheck size={13} /> Accept
                          </button>
                          <button onClick={() => handleRespond(req._id, 'rejected')} className="btn btn-danger btn-sm">
                            <FiX size={13} /> Decline
                          </button>
                        </>
                      )}
                      {req.status === 'accepted' && req.chatRoomId && (
                        <button onClick={() => navigate('/dashboard/chat')} className="btn btn-primary btn-sm">
                          <FiMessageSquare size={13} /> Open Chat
                        </button>
                      )}
                      {req.status === 'completed' && !req.ownerReviewWritten && (
                        <Link to={`/write-review/${req._id}`} className="btn btn-outline btn-sm">
                          <FiStar size={13} /> Review Tenant
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tenant profile modal */}
      {selectedTenant && (
        <div className="modal-overlay" onClick={() => setSelectedTenant(null)}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: 28, maxWidth: 560, width: '100%', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>Tenant Profile</h2>
              <button onClick={() => setSelectedTenant(null)} style={{ border: 'none', background: 'none', fontSize: 20, cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>
                {selectedTenant.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedTenant.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <StarRating rating={Math.round(selectedTenant.averageRating || 0)} size={14} />
                  <span style={{ fontWeight: 700 }}>{selectedTenant.averageRating?.toFixed(1) || 'New'}</span>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>({selectedTenant.totalReviews || 0} reviews)</span>
                </div>
              </div>
            </div>

            {selectedTenant.tenantProfile && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, padding: '16px 0', borderTop: '1px solid var(--border-light)', marginBottom: 20 }}>
                {Object.entries({
                  Gender: selectedTenant.tenantProfile.gender,
                  Age: selectedTenant.tenantProfile.age,
                  Race: selectedTenant.tenantProfile.race,
                  Occupation: selectedTenant.tenantProfile.occupation,
                  'Employment': selectedTenant.tenantProfile.employmentType,
                  Budget: selectedTenant.tenantProfile.budget ? `RM ${selectedTenant.tenantProfile.budget}` : null,
                  Period: selectedTenant.tenantProfile.rentalPeriod,
                  Smoking: selectedTenant.tenantProfile.smokingStatus ? 'Yes' : 'No',
                  Pets: selectedTenant.tenantProfile.petOwner ? 'Yes' : 'No',
                  Nationality: selectedTenant.tenantProfile.nationality,
                }).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 11, color: 'var(--text-light)', marginBottom: 2 }}>{k}</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{v}</div>
                  </div>
                ))}
              </div>
            )}

            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Previous Reviews ({tenantReviews.length})</h3>
            {tenantReviews.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>No reviews yet – this tenant is new.</p>
            ) : (
              tenantReviews.map(r => (
                <div key={r._id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{r.reviewer?.name}</span>
                    <StarRating rating={r.overallRating} size={13} />
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.content}</p>
                  {r.tenantRatings?.wouldRentAgain !== undefined && (
                    <span style={{ fontSize: 12, color: r.tenantRatings.wouldRentAgain ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                      {r.tenantRatings.wouldRentAgain ? '✓ Would rent again' : '✗ Would not rent again'}
                    </span>
                  )}
                </div>
              ))
            )}
            <Link to={`/user/${selectedTenant._id}`} className="btn btn-outline" style={{ marginTop: 16, width: '100%' }}>View Full Profile</Link>
          </div>
        </div>
      )}
    </div>
  );
}
