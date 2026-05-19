const express = require('express');
const axios = require('axios');
const https = require('https');

const router = express();

// proxy endpoint
router.get('/devices', async (req, res) => {
  try {
    const response = await axios.get(
      'https://10.15.130.33:11443/proxy/network/integration/v1/sites/e4a361c3-90fa-3ae9-8657-d97df5470cb4/devices',
      {
        headers: { 'x-api-key': 'UYuVSA0kLI9Oi_1KWOwOIyGEVfvSHb4q' },
        httpsAgent: new https.Agent({ rejectUnauthorized: false }), // bypass SSL self-signed,
        params: {
          limit: 10000,   // coba angka besar, atau 0/-1 kalau API support unlimited
          offset: 0       // kalau API mendukung offset
        }
      }
    );

    res.json(response.data); // kirim data balik ke frontend
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
