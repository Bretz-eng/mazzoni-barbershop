const { execSync } = require('child_process');

console.log('==========================================');
console.log('💈 Iniciando Mazzoni Barbershop na Nuvem...');
console.log('==========================================');

// 1. Sincronizar Prisma com o banco de dados
try {
  console.log('📦 Sincronizando tabelas com o PostgreSQL...');
  execSync('npx prisma db push --accept-data-loss', { stdio: 'inherit' });
  console.log('✅ Banco de dados sincronizado!');
} catch (error) {
  console.warn('⚠️ Aviso ao sincronizar banco:', error.message);
}

// 2. Executar seed inicial de dados
try {
  console.log('🌱 Verificando dados iniciais...');
  execSync('node prisma/seed.js', { stdio: 'inherit' });
} catch (error) {
  console.warn('⚠️ Aviso no seed:', error.message);
}

// 3. Iniciar servidor Next.js
const port = process.env.PORT || 3000;
console.log(`🚀 Iniciando Next.js na porta ${port} e host 0.0.0.0...`);

try {
  execSync(`npx next start -H 0.0.0.0 -p ${port}`, { stdio: 'inherit' });
} catch (error) {
  console.error('Erro ao iniciar Next.js:', error);
  process.exit(1);
}
