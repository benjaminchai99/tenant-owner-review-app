import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiHome, FiShield, FiStar, FiUsers, FiArrowRight } from 'react-icons/fi';
import api from '../utils/api';
import PropertyCard from '../components/PropertyCard';

const CATEGORIES = [
  { label: 'Room', icon: '🛏️', type: 'Room' },
  { label: 'Condo', icon: '🏢', type: 'Condominium' },
  { label: 'Studio', icon: '🏠', type: 'Studio' },
  { label: 'Apartment', icon: '🏗️', type: 'Apartment' },
  { label: 'Serviced Apt', icon: '✨', type: 'Serviced Apartment' },
  { label: 'SOHO', icon: '💼', type: 'SOHO' },
  { label: 'Whole Unit', icon: '🏡', type: 'whole' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ areas: [], properties: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [featured, setFeatured] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    api.get('/properties', { params: { limit: 8 } })
      .then(res => setFeatured(res.data.properties || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (query.length < 2) { setSuggestions({ areas: [], properties: [] }); return; }
    const timer = setTimeout(() => {
      api.get('/locations/autocomplete', { params: { q: query } })
        .then(res => { setSuggestions(res.data); setShowSuggestions(true); })
        .catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClick = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e) => {
    e?.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const selectArea = (area) => {
    navigate(`/search?area=${encodeURIComponent(area.area)}`);
    setShowSuggestions(false);
  };

  const selectProperty = (prop) => {
    navigate(`/search?q=${encodeURIComponent(prop.name)}`);
    setShowSuggestions(false);
  };

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
        position: 'relative', overflow: 'hidden', padding: '80px 0 100px'
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'url(https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=1600) center/cover', opacity: 0.18 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(15,23,42,0.6), rgba(15,23,42,0.85))' }} />
        <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 800, color: 'white', marginBottom: 8, lineHeight: 1.15 }}>
            Find Your Best<br />
            <span style={{ color: 'var(--accent)' }}>Room & Reviews</span><br />
            in Malaysia
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 'clamp(14px, 2vw, 18px)', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            Search rooms, read real reviews from tenants & owners. Make informed rental decisions.
          </p>

          {/* Category pills */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
            {CATEGORIES.map(cat => (
              <button key={cat.type} onClick={() => { setActiveCategory(activeCategory === cat.type ? null : cat.type); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px',
                  borderRadius: 100, border: '1.5px solid rgba(255,255,255,0.2)',
                  background: activeCategory === cat.type ? 'white' : 'rgba(255,255,255,0.08)',
                  color: activeCategory === cat.type ? 'var(--text)' : 'white',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                  backdropFilter: 'blur(4px)'
                }}
              >
                <span>{cat.icon}</span> {cat.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div ref={searchRef} style={{ maxWidth: 700, margin: '0 auto', position: 'relative' }}>
            <form onSubmit={handleSearch} style={{
              display: 'flex', background: 'white', borderRadius: 'var(--radius-xl)',
              overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
            }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 20px', gap: 10 }}>
                <FiMapPin size={20} color="var(--text-light)" />
                <input
                  value={query} onChange={e => setQuery(e.target.value)}
                  onFocus={() => query.length >= 2 && setShowSuggestions(true)}
                  placeholder="Search area, condo name, or location..."
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, padding: '16px 0', background: 'transparent' }}
                />
              </div>
              <button type="submit" style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px',
                background: 'var(--primary)', color: 'white', border: 'none',
                fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-heading)'
              }}>
                <FiSearch size={18} /> Search
              </button>
            </form>

            {/* Autocomplete dropdown */}
            {showSuggestions && (suggestions.areas.length > 0 || suggestions.properties.length > 0) && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 8,
                background: 'white', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-xl)',
                overflow: 'hidden', zIndex: 100, maxHeight: 350, overflowY: 'auto'
              }}>
                {suggestions.areas.length > 0 && (
                  <div>
                    <div style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Areas</div>
                    {suggestions.areas.map((area, i) => (
                      <button key={i} onClick={() => selectArea(area)} style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
                        width: '100%', border: 'none', background: 'none', cursor: 'pointer',
                        fontSize: 14, textAlign: 'left'
                      }}>
                        <FiMapPin size={16} color="var(--primary)" />
                        <div>
                          <div style={{ fontWeight: 600 }}>{area.area}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{area.city}, {area.state}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {suggestions.properties.length > 0 && (
                  <div>
                    <div style={{ padding: '10px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: 0.5, borderTop: suggestions.areas.length ? '1px solid var(--border-light)' : 'none' }}>Properties</div>
                    {suggestions.properties.map((prop, i) => (
                      <button key={i} onClick={() => selectProperty(prop)} style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
                        width: '100%', border: 'none', background: 'none', cursor: 'pointer',
                        fontSize: 14, textAlign: 'left'
                      }}>
                        <FiHome size={16} color="var(--accent)" />
                        <div>
                          <div style={{ fontWeight: 600 }}>{prop.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{prop.area}, {prop.city}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Value props */}
      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <div className="grid-3" style={{ gap: 32 }}>
            {[
              { icon: <FiShield size={28} />, title: 'Verified Reviews', desc: 'Real reviews from verified tenants and owners. No fake reviews allowed.' },
              { icon: <FiStar size={28} />, title: 'Rate & Review', desc: 'Both tenants and owners can leave detailed ratings. Full transparency.' },
              { icon: <FiUsers size={28} />, title: 'Screen Tenants', desc: 'Owners can view tenant ratings before accepting. Filter out bad tenants.' }
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center', padding: 24 }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(37,99,235,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--primary)' }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured listings */}
      {featured.length > 0 && (
        <section style={{ padding: '0 0 60px' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800 }}>Featured Listings</h2>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>Latest rooms and properties in Klang Valley</p>
              </div>
              <button onClick={() => navigate('/search')} className="btn btn-outline btn-sm">
                View All <FiArrowRight size={14} />
              </button>
            </div>
            <div className="grid-4">
              {featured.slice(0, 8).map(p => <PropertyCard key={p._id} property={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Popular areas */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Popular Areas</h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>Browse rooms in popular Klang Valley locations</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {['KLCC', 'Bangsar', 'Mont Kiara', 'Cheras', 'Petaling Jaya', 'Subang Jaya', 'Puchong', 'Cyberjaya', 'Bukit Jalil', 'Kepong', 'Setapak', 'Shah Alam'].map(area => (
              <button key={area} onClick={() => navigate(`/search?area=${encodeURIComponent(area)}`)}
                style={{
                  padding: '10px 20px', borderRadius: 100, border: '1.5px solid var(--border)',
                  background: 'white', fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <FiMapPin size={13} style={{ verticalAlign: -2, marginRight: 6 }} />{area}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--bg-dark)', color: 'var(--text-white)', padding: '48px 0 24px' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 32, marginBottom: 32 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 22, marginBottom: 8 }}>
                Room<span style={{ color: 'var(--accent)' }}>Review</span>
              </div>
              <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', maxWidth: 300 }}>
                Malaysia's trusted platform for tenant and owner reviews. Find rooms, leave reviews, make better rental decisions.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
              <div>
                <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Browse</h4>
                {['Kuala Lumpur', 'Petaling Jaya', 'Subang Jaya', 'Shah Alam'].map(c => (
                  <div key={c}><a href={`/search?city=${c}`} style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 2 }}>{c}</a></div>
                ))}
              </div>
              <div>
                <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.5 }}>For Tenants</h4>
                <div><a href="/search" style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 2 }}>Search Rooms</a></div>
                <div><a href="/register" style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 2 }}>Sign Up</a></div>
              </div>
              <div>
                <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 0.5 }}>For Owners</h4>
                <div><a href="/register" style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 2 }}>List Property</a></div>
                <div><a href="/register" style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 2 }}>Manage Tenants</a></div>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 20, textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
            © 2026 RoomReview Malaysia. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
