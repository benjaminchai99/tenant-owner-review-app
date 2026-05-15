import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiUser, FiLogOut, FiHome, FiMessageSquare, FiList, FiPlusCircle, FiSettings } from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); setProfileOpen(false); };

  return (
    <nav style={{
      background: 'white', borderBottom: '1px solid var(--border)', position: 'sticky',
      top: 0, zIndex: 100, backdropFilter: 'blur(12px)', backgroundColor: 'rgba(255,255,255,0.95)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, position: 'relative' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 22, color: 'var(--primary)' }}>
          <FiHome size={24} />
          <span>Room<span style={{ color: 'var(--accent)' }}>Review</span></span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }} className="desktop-nav">
          <Link to="/search" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Browse</Link>
          {user ? (
            <>
              {user.role === 'owner' && (
                <>
                  <Link to="/dashboard/properties" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>My Properties</Link>
                  <Link to="/dashboard/requests" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Requests</Link>
                </>
              )}
              {user.role === 'tenant' && (
                <Link to="/dashboard/my-requests" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>My Requests</Link>
              )}
              <Link to="/dashboard/chat" style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>Messages</Link>
              <div style={{ position: 'relative' }}>
                <button onClick={() => setProfileOpen(!profileOpen)} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
                  borderRadius: 100, border: '1.5px solid var(--border)', background: 'transparent',
                  fontSize: 14, fontWeight: 500
                }}>
                  {user.avatar ? (
                    <img src={user.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <FiUser size={18} />
                  )}
                  <span className="desktop-only">{user.name?.split(' ')[0]}</span>
                </button>
                {profileOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: '100%', marginTop: 8, background: 'white',
                    borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)',
                    minWidth: 200, overflow: 'hidden', zIndex: 200
                  }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)' }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user.role}</div>
                    </div>
                    <Link to="/dashboard/profile" onClick={() => setProfileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: 'var(--text)' }}>
                      <FiSettings size={16} /> Edit Profile
                    </Link>
                    <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: 'var(--danger)', width: '100%', border: 'none', background: 'none', textAlign: 'left' }}>
                      <FiLogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/login" className="btn btn-outline btn-sm">Log In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="mobile-only" onClick={() => setMenuOpen(!menuOpen)} style={{ border: 'none', background: 'none', padding: 8 }}>
          {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ background: 'white', borderTop: '1px solid var(--border)', padding: 16 }} className="mobile-menu">
          <Link to="/search" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
            <FiList size={18} /> Browse Properties
          </Link>
          {user ? (
            <>
              {user.role === 'owner' && (
                <>
                  <Link to="/dashboard/properties" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
                    <FiHome size={18} /> My Properties
                  </Link>
                  <Link to="/dashboard/add-property" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
                    <FiPlusCircle size={18} /> Add Property
                  </Link>
                  <Link to="/dashboard/requests" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
                    <FiMessageSquare size={18} /> Requests
                  </Link>
                </>
              )}
              {user.role === 'tenant' && (
                <Link to="/dashboard/my-requests" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
                  <FiList size={18} /> My Requests
                </Link>
              )}
              <Link to="/dashboard/chat" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
                <FiMessageSquare size={18} /> Messages
              </Link>
              <Link to="/dashboard/profile" onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, borderBottom: '1px solid var(--border-light)' }}>
                <FiUser size={18} /> Profile
              </Link>
              <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', fontSize: 15, color: 'var(--danger)', border: 'none', background: 'none', width: '100%' }}>
                <FiLogOut size={18} /> Sign Out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 10, paddingTop: 16 }}>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-outline" style={{ flex: 1 }}>Log In</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary" style={{ flex: 1 }}>Sign Up</Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        .desktop-nav { display: flex; }
        .mobile-only { display: none; }
        .desktop-only { display: inline; }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-only { display: block !important; }
          .desktop-only { display: none !important; }
        }
      `}</style>
    </nav>
  );
}
