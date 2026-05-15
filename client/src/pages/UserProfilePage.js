import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FiStar, FiMapPin, FiBriefcase, FiCalendar } from 'react-icons/fi';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, revRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/reviews/user/${id}`)
        ]);
        setProfile(userRes.data);
        setReviews(revRes.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="container" style={{ padding: '40px 0' }}><div className="skeleton" style={{ height: 200 }} /></div>;
  if (!profile) return <div className="container" style={{ padding: '40px 0', textAlign: 'center' }}><h2>User not found</h2></div>;

  const tp = profile.tenantProfile;
  const op = profile.ownerProfile;

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%', background: 'var(--border-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, fontWeight: 800, color: 'var(--primary)'
            }}>
              {profile.avatar ? <img src={profile.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : profile.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800 }}>{profile.name}</h1>
              <span className={`badge ${profile.role === 'owner' ? 'badge-primary' : 'badge-warning'}`} style={{ textTransform: 'capitalize', marginTop: 4 }}>
                {profile.role}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <StarRating rating={Math.round(profile.averageRating)} size={16} />
                <span style={{ fontWeight: 700 }}>{profile.averageRating?.toFixed(1)}</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>({profile.totalReviews} reviews)</span>
              </div>
            </div>
          </div>

          {profile.bio && <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{profile.bio}</p>}

          {/* Tenant profile details */}
          {tp && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, padding: '16px 0', borderTop: '1px solid var(--border-light)' }}>
              {tp.gender && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Gender</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.gender}</div></div>}
              {tp.age && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Age</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.age}</div></div>}
              {tp.race && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Race</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.race}</div></div>}
              {tp.occupation && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Occupation</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.occupation}</div></div>}
              {tp.budget && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Budget</span><div style={{ fontWeight: 600, fontSize: 14 }}>RM {tp.budget}</div></div>}
              {tp.rentalPeriod && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Rental Period</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.rentalPeriod}</div></div>}
              {tp.nationality && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Nationality</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.nationality}</div></div>}
              <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Smoking</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.smokingStatus ? 'Yes' : 'No'}</div></div>
              <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Pets</span><div style={{ fontWeight: 600, fontSize: 14 }}>{tp.petOwner ? 'Yes' : 'No'}</div></div>
            </div>
          )}

          {op && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, padding: '16px 0', borderTop: '1px solid var(--border-light)' }}>
              {op.companyName && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Company</span><div style={{ fontWeight: 600, fontSize: 14 }}>{op.companyName}</div></div>}
              {op.totalProperties && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Properties</span><div style={{ fontWeight: 600, fontSize: 14 }}>{op.totalProperties}</div></div>}
              {op.yearsExperience && <div><span style={{ fontSize: 12, color: 'var(--text-light)' }}>Experience</span><div style={{ fontWeight: 600, fontSize: 14 }}>{op.yearsExperience} years</div></div>}
            </div>
          )}
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-secondary)' }}>No reviews yet</p>
          </div>
        ) : (
          reviews.map(r => <ReviewCard key={r._id} review={r} currentUserId={currentUser?._id} />)
        )}
      </div>
    </div>
  );
}
