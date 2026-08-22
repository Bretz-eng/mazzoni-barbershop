const https = require('https');

function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function check() {
  const loginRes = await new Promise((resolve, reject) => {
    const req = https.request('https://mazzoni-barbershop-production.up.railway.app/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) }));
    });
    req.write(JSON.stringify({ email: 'admin@mazzoni.com', password: 'admin123' }));
    req.end();
  });

  const cookie = loginRes.headers['set-cookie']?.[0];
  console.log('Admin Cookie:', cookie ? 'Presente' : 'Ausente');

  const appRes = await request('https://mazzoni-barbershop-production.up.railway.app/api/appointments', {
    headers: { Cookie: cookie }
  });

  console.log('Status GET /api/appointments:', appRes.status);
  console.log('Agendamentos no banco:', JSON.stringify(appRes.body, null, 2));
}

check();
