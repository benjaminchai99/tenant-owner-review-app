const express = require('express');
const router = express.Router();

// Klang Valley areas and properties for autocomplete
const KLANG_VALLEY_AREAS = [
  // KL
  { area: 'Bukit Bintang', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'KLCC', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Cheras', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Bangsar', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Bangsar South', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Mont Kiara', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Sri Hartamas', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Desa ParkCity', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Setapak', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Wangsa Maju', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Titiwangsa', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Sentul', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Kepong', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Segambut', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Sri Petaling', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'OUG', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Bukit Jalil', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Taman Desa', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'KL Sentral', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  { area: 'Mid Valley', city: 'Kuala Lumpur', state: 'Kuala Lumpur' },
  // PJ
  { area: 'Petaling Jaya', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'SS2', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'Damansara Jaya', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'Damansara Utama', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'Mutiara Damansara', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'Kota Damansara', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'Kelana Jaya', city: 'Petaling Jaya', state: 'Selangor' },
  { area: 'Bandar Utama', city: 'Petaling Jaya', state: 'Selangor' },
  // Subang
  { area: 'Subang Jaya', city: 'Subang Jaya', state: 'Selangor' },
  { area: 'USJ', city: 'Subang Jaya', state: 'Selangor' },
  { area: 'Sunway', city: 'Subang Jaya', state: 'Selangor' },
  { area: 'Puchong', city: 'Puchong', state: 'Selangor' },
  { area: 'Seri Kembangan', city: 'Serdang', state: 'Selangor' },
  { area: 'Cyberjaya', city: 'Cyberjaya', state: 'Selangor' },
  { area: 'Putrajaya', city: 'Putrajaya', state: 'Putrajaya' },
  // Shah Alam
  { area: 'Shah Alam', city: 'Shah Alam', state: 'Selangor' },
  { area: 'Setia Alam', city: 'Shah Alam', state: 'Selangor' },
  { area: 'Klang', city: 'Klang', state: 'Selangor' },
  { area: 'Rawang', city: 'Rawang', state: 'Selangor' },
  { area: 'Ampang', city: 'Ampang', state: 'Selangor' },
];

const POPULAR_CONDOS = [
  { name: 'The Fennel', area: 'Sentul', city: 'Kuala Lumpur' },
  { name: 'Pavilion Suites', area: 'Bukit Bintang', city: 'Kuala Lumpur' },
  { name: 'Vortex KLCC', area: 'KLCC', city: 'Kuala Lumpur' },
  { name: 'The Sentral Residences', area: 'KL Sentral', city: 'Kuala Lumpur' },
  { name: 'Tropicana The Residences', area: 'KLCC', city: 'Kuala Lumpur' },
  { name: 'Marc Residences', area: 'KLCC', city: 'Kuala Lumpur' },
  { name: 'Solaris Dutamas', area: 'Sri Hartamas', city: 'Kuala Lumpur' },
  { name: 'Vista Kiara', area: 'Mont Kiara', city: 'Kuala Lumpur' },
  { name: 'i-Zen Kiara I', area: 'Mont Kiara', city: 'Kuala Lumpur' },
  { name: 'Arcoris Mont Kiara', area: 'Mont Kiara', city: 'Kuala Lumpur' },
  { name: 'Verve Suites', area: 'Mont Kiara', city: 'Kuala Lumpur' },
  { name: 'M City', area: 'Ampang', city: 'Kuala Lumpur' },
  { name: 'Setia Sky Residences', area: 'KLCC', city: 'Kuala Lumpur' },
  { name: 'Sunway Velocity', area: 'Cheras', city: 'Kuala Lumpur' },
  { name: 'EkoCheras', area: 'Cheras', city: 'Kuala Lumpur' },
  { name: 'Citizen @ Old Klang Road', area: 'Mid Valley', city: 'Kuala Lumpur' },
  { name: 'Sunway Geo Residences', area: 'Bangsar South', city: 'Kuala Lumpur' },
  { name: 'The Petalz', area: 'Bangsar South', city: 'Kuala Lumpur' },
  { name: 'South View', area: 'Bangsar South', city: 'Kuala Lumpur' },
  { name: 'One South', area: 'Seri Kembangan', city: 'Serdang' },
  { name: 'D\'Latour', area: 'Bangsar South', city: 'Kuala Lumpur' },
  { name: 'Tropicana Gardens', area: 'Kota Damansara', city: 'Petaling Jaya' },
  { name: 'Empire Damansara', area: 'Damansara Utama', city: 'Petaling Jaya' },
  { name: 'Centrestage', area: 'Petaling Jaya', city: 'Petaling Jaya' },
  { name: 'PJ Midtown', area: 'Petaling Jaya', city: 'Petaling Jaya' },
  { name: 'Sunway Mont Residences', area: 'Petaling Jaya', city: 'Petaling Jaya' },
  { name: 'Pinnacle PJ', area: 'Petaling Jaya', city: 'Petaling Jaya' },
  { name: 'Geo Bukit Rimau', area: 'Shah Alam', city: 'Shah Alam' },
  { name: 'The ERA @ Duta North', area: 'Segambut', city: 'Kuala Lumpur' },
  { name: 'SkyLuxe On The Park', area: 'Bukit Jalil', city: 'Kuala Lumpur' },
];

// Get autocomplete suggestions
router.get('/autocomplete', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ areas: [], properties: [] });

  const query = q.toLowerCase();
  const areas = KLANG_VALLEY_AREAS.filter(a =>
    a.area.toLowerCase().includes(query) || a.city.toLowerCase().includes(query)
  ).slice(0, 5);

  const properties = POPULAR_CONDOS.filter(p =>
    p.name.toLowerCase().includes(query) || p.area.toLowerCase().includes(query)
  ).slice(0, 5);

  res.json({ areas, properties });
});

// Get all areas
router.get('/areas', (req, res) => {
  res.json(KLANG_VALLEY_AREAS);
});

// Get popular condos
router.get('/condos', (req, res) => {
  const { area } = req.query;
  if (area) {
    const filtered = POPULAR_CONDOS.filter(p =>
      p.area.toLowerCase() === area.toLowerCase()
    );
    return res.json(filtered);
  }
  res.json(POPULAR_CONDOS);
});

module.exports = router;
