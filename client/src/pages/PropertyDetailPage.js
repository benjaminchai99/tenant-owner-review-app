import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiHome, FiUsers, FiWifi, FiDroplet, FiWind, FiCheck, FiChevronLeft, FiChevronRight, FiStar, FiSend, FiEye, FiShield } from 'react-icons/fi';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showRequest, setShowRequest] = useState(false);
  const [requestForm, setRequestForm] = useState({ message: '', moveInDate: '', rentalPeriod: '6 months', occupants: 1 });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propRes, revRes] = await Promise.all([
          api.get(`/properties/${id}`),
          api.get(`/reviews/property/${id}`)
        ]);
        setProperty(propRes.data.property);
        setReviews(revRes.data.reviews || revRes.data);
      } catch (err) {
        toast.error('Property not found');
        navigate('/search');
      }
      setLoading(false);
    };
    fetchData();
  }, [id]); // eslint-disable-line

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (user.role !== 'tenant') return toast.error('Only tenants can submit requests');
    setSubmitting(true);
    try {
      await api.post('/requests', { propertyId: id, ...requestForm });
      toast.success('Request submitted successfully!');
      setShowRequest(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    }
    setSubmitting(false);
  };

  const handleHelpful = async (reviewId) => {
    if (!user) return navigate('/login');
    try {
      await api.post(`/reviews/${reviewId}/helpful`);
      const res = await api.get(`/reviews/property/${id}`);
      setReviews(res.data);
    } catch (err) { toast.error('Failed'); }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="skeleton" style={{ height: 400, borderRadius: 'var(--radius-lg)', marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 30, width: '60%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 24 }} />
      </div>
    );
  }

  if (!property) return null;

  const photos = property.photos?.length ? property.photos : [{ url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', caption: '' }];
  const isOwner = user && user._id === property.owner?._id;

  return (
    <div style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* Photo Gallery */}
        <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 24, height: 'clamp(250px, 40vw, 450px)' }}>
          <img src={photos[photoIndex]?.url} alt={photos[photoIndex]?.caption || property.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {photos.length > 1 && (
            <>
              <button onClick={() => setPhotoIndex((photoIndex - 1 + photos.length) % photos.length)}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiChevronLeft size={20} />
              </button>
              <button onClick={() => setPhotoIndex((photoIndex + 1) % photos.length)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 40, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiChevronRight size={20} />
              </button>
              <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
                {photos.map((_, i) => (
                  <div key={i} onClick={() => setPhotoIndex(i)}
                    style={{ width: 8, height: 8, borderRadius: '50%', background: i === photoIndex ? 'white' : 'rgba(255,255,255,0.4)', cursor: 'pointer' }} />
                ))}
              </div>
            </>
          )}
          <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8 }}>
            <span className="badge badge-primary" style={{ fontSize: 13 }}>{property.propertyType}</span>
            {property.roomType && <span className="badge" style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--text)', fontSize: 13 }}>{property.roomType}</span>}
          </div>
          <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(0,0,0,0.5)', color: 'white', padding: '4px 10px', borderRadius: 100, fontSize: 12 }}>
            <FiEye size={12} /> {property.views} views
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32 }} className="detail-grid">
          {/* Main content */}
          <div>
            <h1 style={{ fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 800, marginBottom: 8 }}>{property.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, color: 'var(--text-secondary)' }}>
                <FiMapPin size={14} /> {property.location?.area}, {property.location?.city}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <StarRating rating={Math.round(property.averageRating)} size={14} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>{property.averageRating?.toFixed(1)}</span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>({property.totalReviews} reviews)</span>
              </div>
            </div>

            <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>{property.description}</p>

            {/* Details grid */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Property Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                {[
                  { label: 'Size', value: property.size ? `${property.size} sq ft` : '-' },
                  { label: 'Floor', value: property.floorLevel ? `Level ${property.floorLevel}/${property.totalFloors}` : '-' },
                  { label: 'Furnishing', value: property.furnishing || '-' },
                  { label: 'Bedrooms', value: property.bedrooms || '-' },
                  { label: 'Bathrooms', value: property.bathrooms || '-' },
                  { label: 'Max Occupants', value: property.maxOccupants || '-' },
                  { label: 'Min Rental', value: property.minRentalPeriod || '-' },
                  { label: 'Preferred Gender', value: property.preferredGender || 'Any' },
                ].map((item, i) => (
                  <div key={i} style={{ padding: '8px 0' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>House Rules</h3>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <span className={`badge ${property.smokingAllowed ? 'badge-success' : 'badge-danger'}`}>
                  {property.smokingAllowed ? '✓ Smoking Allowed' : '✗ No Smoking'}
                </span>
                <span className={`badge ${property.petsAllowed ? 'badge-success' : 'badge-danger'}`}>
                  {property.petsAllowed ? '✓ Pets Allowed' : '✗ No Pets'}
                </span>
                <span className={`badge ${property.cookingAllowed ? 'badge-success' : 'badge-danger'}`}>
                  {property.cookingAllowed ? '✓ Cooking Allowed' : '✗ No Cooking'}
                </span>
              </div>
            </div>

            {/* Facilities */}
            {property.facilities?.length > 0 && (
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Facilities & Amenities</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {property.facilities.map(f => (
                    <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, padding: '6px 12px', background: 'var(--bg)', borderRadius: 100, color: 'var(--text-secondary)' }}>
                      <FiCheck size={12} color="var(--success)" /> {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Nearby */}
            {(property.location?.nearbyMRT?.length > 0 || property.location?.nearbyLRT?.length > 0 || property.location?.landmarks?.length > 0) && (
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nearby</h3>
                {property.location?.nearbyMRT?.map(s => <span key={s} className="badge badge-primary" style={{ marginRight: 6, marginBottom: 6 }}>🚇 {s}</span>)}
                {property.location?.nearbyLRT?.map(s => <span key={s} className="badge badge-primary" style={{ marginRight: 6, marginBottom: 6 }}>🚆 {s}</span>)}
                {property.location?.landmarks?.map(s => <span key={s} className="badge" style={{ marginRight: 6, marginBottom: 6, background: 'var(--bg)', color: 'var(--text-secondary)' }}>📍 {s}</span>)}
              </div>
            )}

            {/* Owner info (blurred for non-logged-in) */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Listed By</h3>
              {user ? (
                <Link to={`/user/${property.owner?._id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'var(--primary)' }}>
                    {property.owner?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{property.owner?.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      ⭐ {property.owner?.averageRating?.toFixed(1) || 'New'} · {property.owner?.totalReviews || 0} reviews
                    </div>
                  </div>
                </Link>
              ) : (
                <div style={{ position: 'relative' }}>
                  <div style={{ filter: 'blur(6px)', userSelect: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#e2e8f0' }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>Owner Name Here</div>
                        <div style={{ fontSize: 13, color: '#94a3b8' }}>⭐ 4.5 · 12 reviews</div>
                      </div>
                    </div>
                  </div>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Link to="/login" className="btn btn-primary btn-sm">
                      <FiShield size={14} /> Log in to view owner info
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Reviews */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
                Reviews ({reviews.length})
              </h3>
              {reviews.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                  <FiStar size={32} color="var(--text-light)" />
                  <p style={{ marginTop: 12, color: 'var(--text-secondary)' }}>No reviews yet for this property</p>
                </div>
              ) : (
                reviews.map(r => <ReviewCard key={r._id} review={r} onHelpful={handleHelpful} currentUserId={user?._id} />)
              )}
            </div>
          </div>

          {/* Sidebar - pricing & request */}
          <div className="detail-sidebar">
            <div className="card" style={{ position: 'sticky', top: 80 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 4 }}>
                <span style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
                  RM {property.rental?.toLocaleString()}
                </span>
                <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>/month</span>
              </div>
              {property.deposit && (
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Deposit: RM {property.deposit?.toLocaleString()}
                  {property.utilitiesIncluded ? ' · Utilities included' : property.utilitiesCost ? ` · Est. utilities: RM ${property.utilitiesCost}/mo` : ''}
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 16, marginBottom: 16 }}>
                {[
                  { label: 'Available', value: property.availableDate ? format(new Date(property.availableDate), 'dd MMM yyyy') : 'Now' },
                  { label: 'Min Period', value: property.minRentalPeriod || 'Flexible' },
                  { label: 'Furnishing', value: property.furnishing },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span style={{ fontWeight: 600 }}>{item.value}</span>
                  </div>
                ))}
              </div>

              {property.utilitiesProvided?.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Utilities Included:</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {property.utilitiesProvided.map(u => (
                      <span key={u} className="badge badge-success" style={{ fontSize: 11 }}>{u}</span>
                    ))}
                  </div>
                </div>
              )}

              {!isOwner && (
                <button onClick={() => user ? setShowRequest(true) : navigate('/login')}
                  className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                  <FiSend size={16} /> {user ? 'Submit Request' : 'Log in to Request'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Request Modal */}
        {showRequest && (
          <div className="modal-overlay" onClick={() => setShowRequest(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Submit Rental Request</h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 }}>
                Send a request to the property owner. They'll review your profile and respond.
              </p>
              <form onSubmit={handleSubmitRequest}>
                <div className="input-group">
                  <label>Message to Owner</label>
                  <textarea value={requestForm.message} onChange={e => setRequestForm({ ...requestForm, message: e.target.value })}
                    placeholder="Introduce yourself and why you're interested..." required rows={4} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="input-group">
                    <label>Move-in Date</label>
                    <input type="date" value={requestForm.moveInDate} onChange={e => setRequestForm({ ...requestForm, moveInDate: e.target.value })} required />
                  </div>
                  <div className="input-group">
                    <label>Occupants</label>
                    <input type="number" min="1" value={requestForm.occupants} onChange={e => setRequestForm({ ...requestForm, occupants: e.target.value })} />
                  </div>
                </div>
                <div className="input-group">
                  <label>Rental Period</label>
                  <select value={requestForm.rentalPeriod} onChange={e => setRequestForm({ ...requestForm, rentalPeriod: e.target.value })}>
                    <option>3 months</option>
                    <option>6 months</option>
                    <option>12 months</option>
                    <option>1-2 years</option>
                    <option>2+ years</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                  <button type="button" onClick={() => setShowRequest(false)} className="btn btn-outline">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .detail-grid { grid-template-columns: 1fr 360px; }
        @media (max-width: 900px) {
          .detail-grid { grid-template-columns: 1fr !important; }
          .detail-sidebar { order: -1; }
        }
      `}</style>
    </div>
  );
}
