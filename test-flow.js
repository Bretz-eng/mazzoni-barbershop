const https = require('https');

function request(url, options = {}, postData = null) {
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
    if (postData) req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    req.end();
  });
}

async function testFlow() {
  console.log('1. Buscando serviços e barbeiros...');
  const servicesRes = await request('https://mazzoni-barbershop-production.up.railway.app/api/services');
  const barbersRes = await request('https://mazzoni-barbershop-production.up.railway.app/api/barbers');
  
  console.log('Serviços:', servicesRes.body?.services?.length);
  console.log('Barbeiros:', barbersRes.body?.barbers?.length);

  if (!servicesRes.body?.services?.[0] || !barbersRes.body?.barbers?.[0]) {
    console.error('Nenhum serviço ou barbeiro disponível!');
    return;
  }

  const sId = servicesRes.body.services[0].id;
  const bId = barbersRes.body.barbers[0].id;

  console.log('\n2. Criando agendamento de teste...');
  const newAppRes = await request('https://mazzoni-barbershop-production.up.railway.app/api/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    clientName: 'Cliente Teste Online',
    clientPhone: '(11) 99999-1234',
    clientEmail: 'teste@exemplo.com',
    serviceId: sId,
    barberId: bId,
    date: '2026-08-25',
    timeSlot: '16:00',
    notes: 'Teste automático'
  });

  console.log('Criação Status:', newAppRes.status);
  console.log('Criação Resposta:', newAppRes.body);

  console.log('\n3. Fazendo login como Admin para listar agendamentos...');
  const loginRes = await request('https://mazzoni-barbershop-production.up.railway.app/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    email: 'admin@mazzoni.com',
    password: 'admin123'
  });

  const cookie = loginRes.headers['set-cookie']?.[0];
  console.log('Login Admin Status:', loginRes.status);

  console.log('\n4. Buscando agendamentos no painel admin com cookie...');
  const adminAppsRes = await request('https://mazzoni-barbershop-production.up.railway.app/api/appointments', {
    method: 'GET',
    headers: { Cookie: cookie }
  });

  console.log('Admin Agendamentos Status:', adminAppsRes.status);
  console.log('Total agendamentos retornados:', adminAppsRes.body?.appointments?.length);
  if (adminAppsRes.body?.appointments) {
    adminAppsRes.body.appointments.forEach((a) => {
      console.log(`- [${a.date} às ${a.timeSlot}] ${a.clientName} | ${a.service?.name} | Barbeiro: ${a.barber?.name} | Status: ${a.status}`);
    });
  }
}

testFlow().catch(console.error);
