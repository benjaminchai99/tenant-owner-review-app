import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import api from '../utils/api';
import PropertyCard from '../components/PropertyCard';

const PROPERTY_TYPES = ['Condominium', 'Apartment', 'Serviced Apartment', 'Terrace House', 'Semi-D', 'Bungalow', 'Studio', 'SOHO', 'Townhouse'];
const ROOM_TYPES = ['Master Room', 'Medium Room', 'Single Room', 'Whole Unit', 'Studio'];
const FURNISHING = ['Fully Furnished', 'Partially Furnished', 'Unfurnished'];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('q') || '',
    area: searchParams.get('area') || '',
    city: searchParams.get('city') || '',
    propertyType: searchParams.get('type') || '',
    roomType: searchParams.get('room') || '',
    furnishing: '',
    minRental: '',
    maxRental: '',
    minRating: '',
  });

  useEffect(() => {
    fetchProperties();
  }, [page]); // eslint-disable-line

  useEffect(() => {
    setPage(1);
    fetchProperties();
  }, [filters.area, filters.city]); // eslint-disable-line

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.search) params.search = filters.search;
      if (filters.area) params.area = filters.area;
      if (filters.city) params.city = filters.city;
      if (filters.propertyType) params.propertyType = filters.propertyType;
      if (filters.roomType) params.roomType = filters.roomType;
      if (filters.furnishing) params.furnishing = filters.furnishing;
      if (filters.minRental) params.minRental = filters.minRental;
      if (filters.maxRental) params.maxRental = filters.maxRental;
      if (filters.minRating) params.minRating = filters.minRating;

      const res = await api.get('/properties', { params });
      setProperties(res.data.properties || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const applyFilters = (e) => {
    e?.preventDefault();
    setPage(1);
    fetchProperties();
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({ search: '', area: '', city: '', propertyType: '', roomType: '', furnishing: '', minRental: '', maxRental: '', minRating: '' });
    setSearchParams({});
    setPage(1);
    setTimeout(fetchProperties, 0);
  };

  const FilterSection = ({ title, children }) => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 8, display: 'block' }}>{title}</label>
      {children}
    </div>
  );

  const filtersContent = (
    <div style={{ padding: 0 }}>
      <FilterSection title="Search">
        <input value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })}
          placeholder="Property name, keyword..." style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }} />
      </FilterSection>
      <FilterSection title="Area">
        <input value={filters.area} onChange={e => setFilters({ ...filters, area: e.target.value })}
          placeholder="e.g. KLCC, Bangsar..." style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }} />
      </FilterSection>
      <FilterSection title="Property Type">
        <select value={filters.propertyType} onChange={e => setFilters({ ...filters, propertyType: e.target.value })}
          style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, background: 'white' }}>
          <option value="">All Types</option>
          {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </FilterSection>
      <FilterSection title="Room Type">
        <select value={filters.roomType} onChange={e => setFilters({ ...filters, roomType: e.target.value })}
          style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, background: 'white' }}>
          <option value="">All Rooms</option>
          {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </FilterSection>
      <FilterSection title="Furnishing">
        <select value={filters.furnishing} onChange={e => setFilters({ ...filters, furnishing: e.target.value })}
          style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, background: 'white' }}>
          <option value="">Any</option>
          {FURNISHING.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </FilterSection>
      <FilterSection title="Monthly Rental (RM)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input type="number" value={filters.minRental} onChange={e => setFilters({ ...filters, minRental: e.target.value })}
            placeholder="Min (e.g. 500)" style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }} />
          <input type="number" value={filters.maxRental} onChange={e => setFilters({ ...filters, maxRental: e.target.value })}
            placeholder="Max (e.g. 3000)" style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }} />
        </div>
      </FilterSection>
      <FilterSection title="Min Rating">
        <select value={filters.minRating} onChange={e => setFilters({ ...filters, minRating: e.target.value })}
          style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, background: 'white' }}>
          <option value="">Any Rating</option>
          <option value="3">3+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>
      </FilterSection>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={applyFilters} className="btn btn-primary" style={{ flex: 1 }}>Apply Filters</button>
        <button onClick={clearFilters} className="btn btn-outline">Clear</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '24px 0 60px' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>
              {filters.area ? `Properties in ${filters.area}` : filters.city ? `Properties in ${filters.city}` : filters.search ? `Results for "${filters.search}"` : 'All Properties'}
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
              {total} {total === 1 ? 'property' : 'properties'} found
            </p>
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="btn btn-outline btn-sm" style={{ display: 'none' }}>
            <FiFilter size={14} /> Filters
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className="btn btn-outline btn-sm mobile-filter-btn">
            <FiFilter size={14} /> Filters
          </button>
        </div>

        <div style={{ display: 'flex', gap: 32 }}>
          {/* Sidebar filters - desktop */}
          <div className="desktop-filters" style={{ width: 260, flexShrink: 0 }}>
            <div className="card" style={{ position: 'sticky', top: 80 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiFilter size={16} /> Filters
              </h3>
              {filtersContent}
            </div>
          </div>

          {/* Results */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {loading ? (
              <div className="grid-3">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="skeleton" style={{ height: 200 }} />
                    <div style={{ padding: 14 }}>
                      <div className="skeleton" style={{ height: 18, width: '80%', marginBottom: 8 }} />
                      <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }} />
                      <div className="skeleton" style={{ height: 14, width: '40%' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🏠</div>
                <h3 style={{ fontSize: 18, marginBottom: 8 }}>No properties found</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Try adjusting your search or filters</p>
                <button onClick={clearFilters} className="btn btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="grid-3">
                  {properties.map(p => <PropertyCard key={p._id} property={p} />)}
                </div>
                {total > 12 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                    <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-outline btn-sm">Previous</button>
                    <span style={{ display: 'flex', alignItems: 'center', fontSize: 14, color: 'var(--text-secondary)', padding: '0 12px' }}>
                      Page {page} of {Math.ceil(total / 12)}
                    </span>
                    <button disabled={page >= Math.ceil(total / 12)} onClick={() => setPage(page + 1)} className="btn btn-outline btn-sm">Next</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile filter overlay */}
        {showFilters && (
          <div className="modal-overlay" onClick={() => setShowFilters(false)}>
            <div onClick={e => e.stopPropagation()} style={{
              background: 'white', borderRadius: 'var(--radius-lg)', padding: 24,
              maxWidth: 400, width: '100%', maxHeight: '85vh', overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>Filters</h3>
                <button onClick={() => setShowFilters(false)} style={{ border: 'none', background: 'none' }}><FiX size={20} /></button>
              </div>
              {filtersContent}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .desktop-filters { display: block; }
        .mobile-filter-btn { display: none !important; }
        @media (max-width: 900px) {
          .desktop-filters { display: none !important; }
          .mobile-filter-btn { display: inline-flex !important; }
        }
      `}</style>
    </div>
  );
}
