import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const FACILITIES = ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Playground', 'BBQ Area', 'Function Hall', 'Sauna', 'Tennis Court', 'Mini Market', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Dryer', 'Refrigerator', 'Microwave', 'TV', 'Study Table', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove', 'Balcony'];
const AREAS = ['KLCC', 'Bukit Bintang', 'Bangsar', 'Bangsar South', 'Mont Kiara', 'Cheras', 'Setapak', 'Kepong', 'Bukit Jalil', 'Petaling Jaya', 'Subang Jaya', 'Puchong', 'Shah Alam', 'Cyberjaya', 'Kota Damansara', 'Damansara Utama', 'Kelana Jaya', 'Sri Hartamas', 'Sentul', 'Wangsa Maju', 'Mid Valley', 'KL Sentral', 'Ampang'];

export default function AddPropertyPage() {
  const navigate = useNavigate();
  const { id } = useParams(); // edit mode if present
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', propertyType: 'Condominium', roomType: 'Master Room',
    area: '', city: 'Kuala Lumpur', state: 'Kuala Lumpur', address: '', postcode: '',
    nearbyMRT: '', nearbyLRT: '', landmarks: '',
    rental: '', deposit: '', utilitiesIncluded: false, utilitiesCost: '',
    size: '', bedrooms: 1, bathrooms: 1, floorLevel: '', totalFloors: '',
    furnishing: 'Fully Furnished', availableDate: '', minRentalPeriod: '6 months',
    facilities: [],
    utilitiesProvided: [],
    smokingAllowed: false, petsAllowed: false, cookingAllowed: true,
    maxOccupants: 2, preferredGender: 'Any', allowedTenants: 'Any Race',
    photoUrls: '',
  });

  useEffect(() => {
    if (id) {
      api.get(`/properties/${id}`).then(res => {
        const p = res.data;
        setForm({
          title: p.title || '', description: p.description || '',
          propertyType: p.propertyType || 'Condominium', roomType: p.roomType || 'Master Room',
          area: p.location?.area || '', city: p.location?.city || 'Kuala Lumpur',
          state: p.location?.state || 'Kuala Lumpur', address: p.location?.address || '',
          postcode: p.location?.postcode || '',
          nearbyMRT: p.location?.nearbyMRT?.join(', ') || '',
          nearbyLRT: p.location?.nearbyLRT?.join(', ') || '',
          landmarks: p.location?.landmarks?.join(', ') || '',
          rental: p.rental || '', deposit: p.deposit || '',
          utilitiesIncluded: p.utilitiesIncluded || false, utilitiesCost: p.utilitiesCost || '',
          size: p.size || '', bedrooms: p.bedrooms || 1, bathrooms: p.bathrooms || 1,
          floorLevel: p.floorLevel || '', totalFloors: p.totalFloors || '',
          furnishing: p.furnishing || 'Fully Furnished',
          availableDate: p.availableDate ? p.availableDate.slice(0, 10) : '',
          minRentalPeriod: p.minRentalPeriod || '6 months',
          facilities: p.facilities || [], utilitiesProvided: p.utilitiesProvided || [],
          smokingAllowed: p.smokingAllowed || false, petsAllowed: p.petsAllowed || false,
          cookingAllowed: p.cookingAllowed !== false, maxOccupants: p.maxOccupants || 2,
          preferredGender: p.preferredGender || 'Any', allowedTenants: p.allowedTenants?.[0] || 'Any Race',
          photoUrls: p.photos?.map(ph => ph.url).join('\n') || '',
        });
      }).catch(() => { toast.error('Property not found'); navigate('/dashboard/properties'); });
    }
  }, [id]); // eslint-disable-line

  const toggleFacility = (f) => {
    setForm(prev => ({
      ...prev,
      facilities: prev.facilities.includes(f) ? prev.facilities.filter(x => x !== f) : [...prev.facilities, f]
    }));
  };

  const toggleUtility = (u) => {
    setForm(prev => ({
      ...prev,
      utilitiesProvided: prev.utilitiesProvided.includes(u) ? prev.utilitiesProvided.filter(x => x !== u) : [...prev.utilitiesProvided, u]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.area || !form.rental) return toast.error('Please fill required fields');
    setLoading(true);
    try {
      const payload = {
        title: form.title, description: form.description,
        propertyType: form.propertyType, roomType: form.roomType,
        location: {
          address: form.address, area: form.area, city: form.city,
          state: form.state, postcode: form.postcode,
          nearbyMRT: form.nearbyMRT ? form.nearbyMRT.split(',').map(s => s.trim()).filter(Boolean) : [],
          nearbyLRT: form.nearbyLRT ? form.nearbyLRT.split(',').map(s => s.trim()).filter(Boolean) : [],
          landmarks: form.landmarks ? form.landmarks.split(',').map(s => s.trim()).filter(Boolean) : [],
        },
        rental: Number(form.rental), deposit: Number(form.deposit) || Number(form.rental) * 2,
        utilitiesIncluded: form.utilitiesIncluded, utilitiesCost: Number(form.utilitiesCost) || 0,
        size: Number(form.size) || undefined, bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms), floorLevel: Number(form.floorLevel) || undefined,
        totalFloors: Number(form.totalFloors) || undefined,
        furnishing: form.furnishing, availableDate: form.availableDate || undefined,
        minRentalPeriod: form.minRentalPeriod,
        facilities: form.facilities, utilitiesProvided: form.utilitiesProvided,
        smokingAllowed: form.smokingAllowed, petsAllowed: form.petsAllowed,
        cookingAllowed: form.cookingAllowed, maxOccupants: Number(form.maxOccupants),
        preferredGender: form.preferredGender, allowedTenants: [form.allowedTenants],
        photos: form.photoUrls ? form.photoUrls.split('\n').filter(Boolean).map(url => ({ url: url.trim(), caption: '' })) : [],
      };

      if (id) {
        await api.put(`/properties/${id}`, payload);
        toast.success('Property updated!');
      } else {
        await api.post('/properties', payload);
        toast.success('Property created!');
      }
      navigate('/dashboard/properties');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save property');
    }
    setLoading(false);
  };

  const Section = ({ title, children }) => (
    <div className="card" style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>{title}</h3>
      {children}
    </div>
  );

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>{id ? 'Edit Property' : 'Add New Property'}</h1>

        <form onSubmit={handleSubmit}>
          <Section title="Basic Info">
            <div className="input-group">
              <label>Title *</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Cozy Master Room at Sunway Velocity" required />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} placeholder="Describe the property..." />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <div className="input-group">
                <label>Property Type</label>
                <select value={form.propertyType} onChange={e => setForm({ ...form, propertyType: e.target.value })}>
                  {['Condominium', 'Apartment', 'Serviced Apartment', 'Terrace House', 'Semi-D', 'Bungalow', 'Studio', 'SOHO', 'Townhouse'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Room Type</label>
                <select value={form.roomType} onChange={e => setForm({ ...form, roomType: e.target.value })}>
                  {['Master Room', 'Medium Room', 'Single Room', 'Whole Unit', 'Studio'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
          </Section>

          <Section title="Location">
            <div className="input-group">
              <label>Address</label>
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
              <div className="input-group">
                <label>Area *</label>
                <select value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} required>
                  <option value="">Select Area</option>
                  {AREAS.map(a => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>City</label>
                <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Postcode</label>
                <input value={form.postcode} onChange={e => setForm({ ...form, postcode: e.target.value })} />
              </div>
            </div>
            <div className="input-group">
              <label>Nearby MRT (comma separated)</label>
              <input value={form.nearbyMRT} onChange={e => setForm({ ...form, nearbyMRT: e.target.value })} placeholder="e.g. Cochrane MRT, Maluri MRT" />
            </div>
            <div className="input-group">
              <label>Nearby Landmarks (comma separated)</label>
              <input value={form.landmarks} onChange={e => setForm({ ...form, landmarks: e.target.value })} placeholder="e.g. Sunway Velocity Mall, Mid Valley" />
            </div>
          </Section>

          <Section title="Pricing">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
              <div className="input-group">
                <label>Monthly Rental (RM) *</label>
                <input type="number" value={form.rental} onChange={e => setForm({ ...form, rental: e.target.value })} required />
              </div>
              <div className="input-group">
                <label>Deposit (RM)</label>
                <input type="number" value={form.deposit} onChange={e => setForm({ ...form, deposit: e.target.value })} placeholder="Default: 2x rental" />
              </div>
              <div className="input-group">
                <label>Utilities Cost (RM/mo)</label>
                <input type="number" value={form.utilitiesCost} onChange={e => setForm({ ...form, utilitiesCost: e.target.value })} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.utilitiesIncluded} onChange={e => setForm({ ...form, utilitiesIncluded: e.target.checked })} />
              Utilities included in rental
            </label>
          </Section>

          <Section title="Property Details">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0 16px' }}>
              <div className="input-group"><label>Size (sq ft)</label><input type="number" value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} /></div>
              <div className="input-group"><label>Bedrooms</label><input type="number" value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: e.target.value })} min="1" /></div>
              <div className="input-group"><label>Bathrooms</label><input type="number" value={form.bathrooms} onChange={e => setForm({ ...form, bathrooms: e.target.value })} min="1" /></div>
              <div className="input-group"><label>Floor Level</label><input type="number" value={form.floorLevel} onChange={e => setForm({ ...form, floorLevel: e.target.value })} /></div>
              <div className="input-group"><label>Total Floors</label><input type="number" value={form.totalFloors} onChange={e => setForm({ ...form, totalFloors: e.target.value })} /></div>
              <div className="input-group">
                <label>Furnishing</label>
                <select value={form.furnishing} onChange={e => setForm({ ...form, furnishing: e.target.value })}>
                  <option>Fully Furnished</option><option>Partially Furnished</option><option>Unfurnished</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <div className="input-group">
                <label>Available Date</label>
                <input type="date" value={form.availableDate} onChange={e => setForm({ ...form, availableDate: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Min Rental Period</label>
                <select value={form.minRentalPeriod} onChange={e => setForm({ ...form, minRentalPeriod: e.target.value })}>
                  <option>3 months</option><option>6 months</option><option>12 months</option><option>Flexible</option>
                </select>
              </div>
            </div>
          </Section>

          <Section title="Rules">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <div className="input-group"><label>Max Occupants</label><input type="number" value={form.maxOccupants} onChange={e => setForm({ ...form, maxOccupants: e.target.value })} min="1" /></div>
              <div className="input-group">
                <label>Preferred Gender</label>
                <select value={form.preferredGender} onChange={e => setForm({ ...form, preferredGender: e.target.value })}>
                  <option>Any</option><option>Male</option><option>Female</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24, marginTop: 8, flexWrap: 'wrap' }}>
              {[
                { key: 'smokingAllowed', label: 'Smoking Allowed' },
                { key: 'petsAllowed', label: 'Pets Allowed' },
                { key: 'cookingAllowed', label: 'Cooking Allowed' },
              ].map(rule => (
                <label key={rule.key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form[rule.key]} onChange={e => setForm({ ...form, [rule.key]: e.target.checked })} />
                  {rule.label}
                </label>
              ))}
            </div>
          </Section>

          <Section title="Facilities & Amenities">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {FACILITIES.map(f => (
                <button type="button" key={f} onClick={() => toggleFacility(f)}
                  style={{
                    padding: '6px 14px', borderRadius: 100, fontSize: 13, cursor: 'pointer',
                    border: `1.5px solid ${form.facilities.includes(f) ? 'var(--primary)' : 'var(--border)'}`,
                    background: form.facilities.includes(f) ? 'rgba(37,99,235,0.08)' : 'white',
                    color: form.facilities.includes(f) ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: form.facilities.includes(f) ? 600 : 400
                  }}>
                  {form.facilities.includes(f) ? '✓ ' : ''}{f}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Utilities Included">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Electricity', 'Water', 'WiFi', 'Gas'].map(u => (
                <button type="button" key={u} onClick={() => toggleUtility(u)}
                  style={{
                    padding: '6px 14px', borderRadius: 100, fontSize: 13, cursor: 'pointer',
                    border: `1.5px solid ${form.utilitiesProvided.includes(u) ? 'var(--success)' : 'var(--border)'}`,
                    background: form.utilitiesProvided.includes(u) ? 'rgba(16,185,129,0.08)' : 'white',
                    color: form.utilitiesProvided.includes(u) ? 'var(--success)' : 'var(--text-secondary)',
                    fontWeight: form.utilitiesProvided.includes(u) ? 600 : 400
                  }}>
                  {form.utilitiesProvided.includes(u) ? '✓ ' : ''}{u}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Photos">
            <div className="input-group">
              <label>Photo URLs (one per line)</label>
              <textarea value={form.photoUrls} onChange={e => setForm({ ...form, photoUrls: e.target.value })}
                rows={4} placeholder="https://images.unsplash.com/photo-xxx&#10;https://images.unsplash.com/photo-yyy" />
              <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4 }}>
                Paste image URLs. For production use, integrate Cloudinary upload.
              </div>
            </div>
          </Section>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Saving...' : id ? 'Update Property' : 'Create Property'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard/properties')} className="btn btn-outline btn-lg">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
