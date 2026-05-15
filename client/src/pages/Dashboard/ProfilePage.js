import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import api from '../../utils/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '',
    // Tenant fields
    gender: user?.tenantProfile?.gender || '',
    age: user?.tenantProfile?.age || '',
    race: user?.tenantProfile?.race || '',
    occupation: user?.tenantProfile?.occupation || '',
    employmentType: user?.tenantProfile?.employmentType || '',
    monthlyIncome: user?.tenantProfile?.monthlyIncome || '',
    budget: user?.tenantProfile?.budget || '',
    rentalPeriod: user?.tenantProfile?.rentalPeriod || '',
    smokingStatus: user?.tenantProfile?.smokingStatus || false,
    petOwner: user?.tenantProfile?.petOwner || false,
    numOccupants: user?.tenantProfile?.numOccupants || 1,
    nationality: user?.tenantProfile?.nationality || 'Malaysian',
    // Owner fields
    companyName: user?.ownerProfile?.companyName || '',
    totalProperties: user?.ownerProfile?.totalProperties || '',
    yearsExperience: user?.ownerProfile?.yearsExperience || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name: form.name, phone: form.phone, bio: form.bio };
      if (user.role === 'tenant') {
        payload.tenantProfile = {
          gender: form.gender, age: form.age ? Number(form.age) : undefined,
          race: form.race, occupation: form.occupation,
          employmentType: form.employmentType,
          monthlyIncome: form.monthlyIncome ? Number(form.monthlyIncome) : undefined,
          budget: form.budget ? Number(form.budget) : undefined,
          rentalPeriod: form.rentalPeriod, smokingStatus: form.smokingStatus,
          petOwner: form.petOwner, numOccupants: Number(form.numOccupants),
          nationality: form.nationality
        };
      } else {
        payload.ownerProfile = {
          companyName: form.companyName,
          totalProperties: form.totalProperties ? Number(form.totalProperties) : undefined,
          yearsExperience: form.yearsExperience ? Number(form.yearsExperience) : undefined,
        };
      }
      const res = await api.put('/users/profile', payload);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setLoading(false);
  };

  const Field = ({ label, children }) => (
    <div className="input-group">{label && <label>{label}</label>}{children}</div>
  );

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="container" style={{ maxWidth: 700 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Edit Profile</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 14 }}>
          {user?.role === 'tenant' ? 'Complete your profile to help owners learn about you' : 'Update your business information'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Basic Info</h3>
            <Field label="Full Name">
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Phone">
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="012-3456789" />
            </Field>
            <Field label="Bio">
              <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Tell us about yourself..." rows={3} />
            </Field>
          </div>

          {user?.role === 'tenant' && (
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Tenant Profile</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
                <Field label="Gender">
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option>
                  </select>
                </Field>
                <Field label="Age">
                  <input type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} min="18" max="99" />
                </Field>
                <Field label="Race">
                  <select value={form.race} onChange={e => setForm({ ...form, race: e.target.value })}>
                    <option value="">Select</option>
                    <option>Malay</option><option>Chinese</option><option>Indian</option><option>Others</option>
                  </select>
                </Field>
                <Field label="Nationality">
                  <input value={form.nationality} onChange={e => setForm({ ...form, nationality: e.target.value })} />
                </Field>
                <Field label="Occupation">
                  <input value={form.occupation} onChange={e => setForm({ ...form, occupation: e.target.value })} placeholder="e.g. Software Engineer" />
                </Field>
                <Field label="Employment Type">
                  <select value={form.employmentType} onChange={e => setForm({ ...form, employmentType: e.target.value })}>
                    <option value="">Select</option>
                    <option>Employed</option><option>Self-Employed</option><option>Student</option><option>Freelance</option>
                  </select>
                </Field>
                <Field label="Monthly Income (RM)">
                  <input type="number" value={form.monthlyIncome} onChange={e => setForm({ ...form, monthlyIncome: e.target.value })} placeholder="e.g. 5000" />
                </Field>
                <Field label="Budget (RM/month)">
                  <input type="number" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} placeholder="e.g. 1500" />
                </Field>
                <Field label="Rental Period">
                  <select value={form.rentalPeriod} onChange={e => setForm({ ...form, rentalPeriod: e.target.value })}>
                    <option value="">Select</option>
                    <option>3-6 months</option><option>6-12 months</option><option>1-2 years</option><option>2+ years</option>
                  </select>
                </Field>
                <Field label="No. of Occupants">
                  <input type="number" value={form.numOccupants} onChange={e => setForm({ ...form, numOccupants: e.target.value })} min="1" />
                </Field>
              </div>
              <div style={{ display: 'flex', gap: 24, marginTop: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.smokingStatus} onChange={e => setForm({ ...form, smokingStatus: e.target.checked })} />
                  Smoker
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.petOwner} onChange={e => setForm({ ...form, petOwner: e.target.checked })} />
                  Pet Owner
                </label>
              </div>
            </div>
          )}

          {user?.role === 'owner' && (
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Owner Profile</h3>
              <Field label="Company Name (optional)">
                <input value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="e.g. ABC Properties" />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
                <Field label="Total Properties">
                  <input type="number" value={form.totalProperties} onChange={e => setForm({ ...form, totalProperties: e.target.value })} />
                </Field>
                <Field label="Years of Experience">
                  <input type="number" value={form.yearsExperience} onChange={e => setForm({ ...form, yearsExperience: e.target.value })} />
                </Field>
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
