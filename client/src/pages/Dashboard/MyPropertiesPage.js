import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiStar } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../utils/api';

export default function MyPropertiesPage() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/properties/owner/my-listings')
      .then(res => setProperties(res.data))
      .catch(() => toast.error('Failed to load properties'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;
    try {
      await api.delete(`/properties/${id}`);
      setProperties(properties.filter(p => p._id !== id));
      toast.success('Property deleted');
    } catch (err) { toast.error('Failed to delete'); }
  };

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>My Properties</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{properties.length} listing{properties.length !== 1 ? 's' : ''}</p>
          </div>
          <Link to="/dashboard/add-property" className="btn btn-primary"><FiPlus size={16} /> Add Property</Link>
        </div>

        {loading ? (
          <div className="grid-3">{[1, 2, 3].map(i => <div key={i} className="card skeleton" style={{ height: 240 }} />)}</div>
        ) : properties.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🏠</div>
            <h3 style={{ marginBottom: 8 }}>No properties yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Start by adding your first property listing</p>
            <Link to="/dashboard/add-property" className="btn btn-primary"><FiPlus size={16} /> Add Property</Link>
          </div>
        ) : (
          <div className="grid-3">
            {properties.map(p => (
              <div key={p._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ height: 160, overflow: 'hidden', position: 'relative' }}>
                  <img src={p.photos?.[0]?.url || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400'}
                    alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{ position: 'absolute', top: 8, right: 8, background: p.isActive ? 'var(--success)' : 'var(--text-light)', color: 'white', padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 600 }}>
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div style={{ padding: 14 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.title}</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{p.location?.area}, {p.location?.city}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>RM {p.rental?.toLocaleString()}/mo</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <FiStar size={12} /> {p.averageRating?.toFixed(1)} · <FiEye size={12} /> {p.views}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => navigate(`/property/${p._id}`)} className="btn btn-outline btn-sm" style={{ flex: 1 }}><FiEye size={13} /> View</button>
                    <button onClick={() => navigate(`/dashboard/edit-property/${p._id}`)} className="btn btn-outline btn-sm" style={{ flex: 1 }}><FiEdit2 size={13} /> Edit</button>
                    <button onClick={() => handleDelete(p._id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.3)' }}><FiTrash2 size={13} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
