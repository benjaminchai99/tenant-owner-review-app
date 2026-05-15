import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiStar } from 'react-icons/fi';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

const PROPERTY_CRITERIA = [
  { key: 'cleanliness', label: 'Cleanliness' },
  { key: 'maintenance', label: 'Maintenance' },
  { key: 'valueForMoney', label: 'Value for Money' },
  { key: 'location', label: 'Location' },
  { key: 'ownerResponsiveness', label: 'Owner Responsiveness' },
];

const TENANT_CRITERIA = [
  { key: 'cleanliness', label: 'Cleanliness' },
  { key: 'rentPayment', label: 'Rent Payment Timeliness' },
  { key: 'communication', label: 'Communication' },
  { key: 'propertyRespect', label: 'Property Care' },
];

export default function WriteReviewPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    overallRating: 0,
    title: '',
    content: '',
    propertyRatings: { cleanliness: 0, maintenance: 0, valueForMoney: 0, location: 0, ownerResponsiveness: 0 },
    tenantRatings: { cleanliness: 0, rentPayment: 0, communication: 0, propertyRespect: 0, wouldRentAgain: true },
  });

  useEffect(() => {
    // Fetch request details to know who to review
    const fetchRequest = async () => {
      try {
        const endpoint = user?.role === 'tenant' ? '/requests/tenant' : '/requests/owner';
        const res = await api.get(endpoint);
        const req = res.data.find(r => r._id === requestId);
        if (req) setRequest(req);
        else toast.error('Request not found');
      } catch { toast.error('Failed to load request'); }
      setLoading(false);
    };
    if (user) fetchRequest();
  }, [requestId, user]);

  const isTenant = user?.role === 'tenant';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.overallRating === 0) return toast.error('Please select an overall rating');
    if (!form.content) return toast.error('Please write a review');

    setSubmitting(true);
    try {
      const payload = {
        overallRating: form.overallRating,
        title: form.title,
        content: form.content,
        rentalRequest: requestId,
      };

      if (isTenant) {
        payload.targetType = 'property';
        payload.targetProperty = request.property?._id;
        payload.targetUser = request.owner?._id;
        payload.propertyRatings = form.propertyRatings;
      } else {
        payload.targetType = 'tenant';
        payload.targetUser = request.tenant?._id;
        payload.tenantRatings = form.tenantRatings;
      }

      await api.post('/reviews', payload);
      toast.success('Review submitted! Thank you.');
      navigate(isTenant ? '/dashboard/my-requests' : '/dashboard/requests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
    setSubmitting(false);
  };

  const RatingRow = ({ label, value, onChange }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
      <span style={{ fontSize: 14, color: 'var(--text)' }}>{label}</span>
      <div style={{ display: 'flex', gap: 4 }}>
        {[1, 2, 3, 4, 5].map(i => (
          <button key={i} type="button" onClick={() => onChange(i)}
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 2 }}>
            <FiStar size={22} fill={i <= value ? '#f59e0b' : 'none'} color={i <= value ? '#f59e0b' : '#cbd5e1'} />
          </button>
        ))}
      </div>
    </div>
  );

  if (loading) return <div className="container" style={{ padding: '40px 0' }}><div className="skeleton" style={{ height: 300 }} /></div>;
  if (!request) return <div className="container" style={{ padding: '40px 0', textAlign: 'center' }}><h2>Request not found</h2></div>;

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container" style={{ maxWidth: 680 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
          Write a Review
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
          {isTenant ? `Review your stay at ${request.property?.title}` : `Review tenant ${request.tenant?.name}`}
        </p>

        <form onSubmit={handleSubmit}>
          {/* Overall rating */}
          <div className="card" style={{ marginBottom: 20, textAlign: 'center', padding: 32 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Overall Rating</h3>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
              {[1, 2, 3, 4, 5].map(i => (
                <button key={i} type="button" onClick={() => setForm({ ...form, overallRating: i })}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', transition: 'transform 0.1s' }}>
                  <FiStar size={40} fill={i <= form.overallRating ? '#f59e0b' : 'none'} color={i <= form.overallRating ? '#f59e0b' : '#cbd5e1'} />
                </button>
              ))}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][form.overallRating] || 'Select a rating'}
            </div>
          </div>

          {/* Detailed ratings */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Detailed Ratings</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Rate specific aspects</p>

            {isTenant ? (
              PROPERTY_CRITERIA.map(c => (
                <RatingRow key={c.key} label={c.label} value={form.propertyRatings[c.key]}
                  onChange={(v) => setForm({ ...form, propertyRatings: { ...form.propertyRatings, [c.key]: v } })} />
              ))
            ) : (
              <>
                {TENANT_CRITERIA.map(c => (
                  <RatingRow key={c.key} label={c.label} value={form.tenantRatings[c.key]}
                    onChange={(v) => setForm({ ...form, tenantRatings: { ...form.tenantRatings, [c.key]: v } })} />
                ))}
                <div style={{ padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                    <span style={{ fontSize: 14 }}>Would rent to this tenant again?</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => setForm({ ...form, tenantRatings: { ...form.tenantRatings, wouldRentAgain: true } })}
                        className={`btn btn-sm ${form.tenantRatings.wouldRentAgain ? 'btn-success' : 'btn-outline'}`}>
                        Yes
                      </button>
                      <button type="button" onClick={() => setForm({ ...form, tenantRatings: { ...form.tenantRatings, wouldRentAgain: false } })}
                        className={`btn btn-sm ${!form.tenantRatings.wouldRentAgain ? 'btn-danger' : 'btn-outline'}`}>
                        No
                      </button>
                    </div>
                  </label>
                </div>
              </>
            )}
          </div>

          {/* Review text */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Your Review</h3>
            <div className="input-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Summarize your experience" />
            </div>
            <div className="input-group">
              <label>Review *</label>
              <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
                rows={5} required placeholder={isTenant ? 'Share your experience living here. What was it like?' : 'Describe this tenant\'s behaviour and reliability...'} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ flex: 1 }}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn btn-outline btn-lg">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
