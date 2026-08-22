import { prisma } from './db';
import bcrypt from 'bcryptjs';

let isInitialized = false;

export async function ensureDatabaseReady() {
  if (isInitialized) return;

  try {
    // 1. Criar tabelas se não existirem no PostgreSQL
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT UNIQUE NOT NULL,
        "password" TEXT NOT NULL,
        "phone" TEXT NOT NULL,
        "role" TEXT DEFAULT 'CLIENT' NOT NULL,
        "avatar" TEXT,
        "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Service" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "category" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "price" DOUBLE PRECISION NOT NULL,
        "durationMinutes" INTEGER DEFAULT 30 NOT NULL,
        "imageUrl" TEXT,
        "popular" BOOLEAN DEFAULT false NOT NULL,
        "active" BOOLEAN DEFAULT true NOT NULL,
        "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Barber" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "bio" TEXT,
        "avatarUrl" TEXT,
        "specialties" TEXT,
        "workingHoursStart" TEXT DEFAULT '09:00' NOT NULL,
        "workingHoursEnd" TEXT DEFAULT '19:00' NOT NULL,
        "lunchStart" TEXT DEFAULT '12:00' NOT NULL,
        "lunchEnd" TEXT DEFAULT '13:00' NOT NULL,
        "workingDays" TEXT DEFAULT '1,2,3,4,5,6' NOT NULL,
        "active" BOOLEAN DEFAULT true NOT NULL,
        "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Appointment" (
        "id" TEXT PRIMARY KEY,
        "clientName" TEXT NOT NULL,
        "clientPhone" TEXT NOT NULL,
        "clientEmail" TEXT,
        "date" TEXT NOT NULL,
        "timeSlot" TEXT NOT NULL,
        "status" TEXT DEFAULT 'CONFIRMED' NOT NULL,
        "notes" TEXT,
        "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
        "serviceId" TEXT NOT NULL REFERENCES "Service"("id") ON DELETE RESTRICT,
        "barberId" TEXT NOT NULL REFERENCES "Barber"("id") ON DELETE RESTRICT,
        "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SiteSetting" (
        "id" TEXT PRIMARY KEY,
        "heroBadge" TEXT NOT NULL,
        "heroTitle" TEXT NOT NULL,
        "heroSubtitle" TEXT NOT NULL,
        "stat1Number" TEXT NOT NULL,
        "stat1Label" TEXT NOT NULL,
        "stat2Number" TEXT NOT NULL,
        "stat2Label" TEXT NOT NULL,
        "stat3Number" TEXT NOT NULL,
        "stat3Label" TEXT NOT NULL,
        "stat4Number" TEXT NOT NULL,
        "stat4Label" TEXT NOT NULL,
        "comfortTitle" TEXT NOT NULL,
        "comfortText" TEXT NOT NULL,
        "address" TEXT NOT NULL,
        "phone" TEXT NOT NULL,
        "whatsapp" TEXT NOT NULL,
        "instagram" TEXT NOT NULL,
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);

    // 2. Verificar e criar Administrador padrão
    const adminExists = await prisma.user.findFirst({
      where: { email: 'admin@mazzoni.com' },
    }).catch(() => null);

    if (!adminExists) {
      const adminPass = await bcrypt.hash('admin123', 10);
      await prisma.user.create({
        data: {
          id: 'admin-master-id',
          name: 'Lucas Mazzoni (Admin)',
          email: 'admin@mazzoni.com',
          password: adminPass,
          phone: '(11) 99999-8888',
          role: 'ADMIN',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
        },
      });

      const clientPass = await bcrypt.hash('cliente123', 10);
      await prisma.user.create({
        data: {
          id: 'cliente-demo-id',
          name: 'Matheus Oliveira',
          email: 'cliente@exemplo.com',
          password: clientPass,
          phone: '(11) 98765-4321',
          role: 'CLIENT',
        },
      });
    }

    // 3. Verificar e criar Barbeiros padrão
    const barberCount = await prisma.barber.count().catch(() => 0);
    if (barberCount === 0) {
      await prisma.barber.createMany({
        data: [
          {
            id: 'barber-lucas',
            name: 'Lucas Mazzoni',
            bio: 'Fundador e mestre barbeiro com mais de 10 anos de experiência.',
            avatarUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&h=400&fit=crop',
            specialties: 'Visagismo, Fade Navalhado, Pigmentação de Barba',
            workingHoursStart: '09:00',
            workingHoursEnd: '20:00',
            lunchStart: '13:00',
            lunchEnd: '14:00',
            workingDays: '1,2,3,4,5,6',
          },
          {
            id: 'barber-gabriel',
            name: 'Gabriel Santos',
            bio: 'Especialista em alinhamento de barba e cortes clássicos.',
            avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
            specialties: 'Barba Alinhada, Corte Clássico, Visagismo',
            workingHoursStart: '09:00',
            workingHoursEnd: '19:00',
            lunchStart: '12:00',
            lunchEnd: '13:00',
            workingDays: '1,2,3,4,5,6',
          },
          {
            id: 'barber-diego',
            name: 'Diego Silva',
            bio: 'Referência em cortes urbanos, freestyle e texturizações.',
            avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
            specialties: 'Freestyle, Texturização, Degradê Americano',
            workingHoursStart: '10:00',
            workingHoursEnd: '20:00',
            lunchStart: '14:00',
            lunchEnd: '15:00',
            workingDays: '2,3,4,5,6',
          },
        ],
      });
    }

    // 4. Verificar e criar Serviços padrão
    const serviceCount = await prisma.service.count().catch(() => 0);
    if (serviceCount === 0) {
      await prisma.service.createMany({
        data: [
          {
            name: 'Corte Tradicional / Degradê',
            category: 'CORTE',
            description: 'Corte moderno com tesoura e máquina, degradê suave (fade) e finalização com pomada premium.',
            price: 50.0,
            durationMinutes: 30,
            imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=400&fit=crop',
            popular: true,
          },
          {
            name: 'Barba Completa & Alinhamento',
            category: 'BARBA',
            description: 'Modelagem completa com navalha descartável, hidratação de barba e pós-barba refrescante.',
            price: 40.0,
            durationMinutes: 30,
            imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&h=400&fit=crop',
            popular: true,
          },
          {
            name: 'Combo Mazzoni VIP (Corte + Barba + Pigmentação)',
            category: 'COMBO',
            description: 'A experiência completa de transformação com corte, barba alinhada e pigmentação capilar.',
            price: 110.0,
            durationMinutes: 70,
            imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&h=400&fit=crop',
            popular: true,
          },
        ],
      });
    }

    // 5. Verificar e inicializar Configurações do Site (SiteSetting)
    const settingsCount: any = await prisma.$queryRawUnsafe(`
      SELECT count(*) as count FROM "SiteSetting" WHERE "id" = 'main-settings'
    `).catch(() => [{ count: 0 }]);

    if (Number(settingsCount[0]?.count || 0) === 0) {
      await prisma.$executeRawUnsafe(`
        INSERT INTO "SiteSetting" (
          "id", "heroBadge", "heroTitle", "heroSubtitle",
          "stat1Number", "stat1Label", "stat2Number", "stat2Label",
          "stat3Number", "stat3Label", "stat4Number", "stat4Label",
          "comfortTitle", "comfortText",
          "address", "phone", "whatsapp", "instagram"
        ) VALUES (
          'main-settings',
          'Mazzoni Barbershop • Estilo & Precisão',
          'ELEVE SEU ESTILO AO NÍVEL MÁXIMO',
          'Especialistas em Cortes Modernos, Barba Alinhada e Pigmentação de Alta Definição.',
          '10k+', 'Cortes Realizados',
          'Premium', 'Experiência Única',
          '100%', 'Pontualidade',
          'Online', 'Agendamento 24h',
          'Conforto & Cortesia',
          'Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.',
          'Mazzoni Barbershop',
          '(11) 99999-8888',
          '5511999998888',
          '@mazzonibarbershop'
        )
        ON CONFLICT ("id") DO NOTHING;
      `).catch((err) => console.error('Erro ao semear SiteSetting:', err));
    }

    isInitialized = true;
    console.log('✅ Banco de dados PostgreSQL verificado com sucesso.');
  } catch (error) {
    console.error('⚠️ Erro ao inicializar banco de dados:', error);
  }
}
