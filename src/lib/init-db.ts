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
            bio: 'Especialista em barboterapia tradicional e toalha quente.',
            avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
            specialties: 'Barbaterapia, Toalha Quente, Corte Clássico',
            workingHoursStart: '09:00',
            workingHoursEnd: '19:00',
            lunchStart: '12:00',
            lunchEnd: '13:00',
            workingDays: '1,2,3,4,5,6',
          },
          {
            id: 'barber-diego',
            name: 'Diego Silva',
            bio: 'Mestre em texturização, alinhamento capilar e pigmentação HD.',
            avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop',
            specialties: 'Pigmentação Capilar, Freestyle, Cortes Modernos',
            workingHoursStart: '10:00',
            workingHoursEnd: '20:00',
            lunchStart: '14:00',
            lunchEnd: '15:00',
            workingDays: '1,2,3,4,5,6',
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
            name: 'Combo Mazzoni VIP (Corte + Barba + Pigmentação)',
            category: 'COMBO',
            description: 'A experiência completa: corte visagista, toalha quente e pigmentação HD.',
            price: 130.0,
            durationMinutes: 75,
            popular: true,
            imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=400&fit=crop',
          },
          {
            name: 'Combo Executivo (Corte + Barba)',
            category: 'COMBO',
            description: 'Corte degradê ou clássico e barba esculpida na navalha com toalha quente.',
            price: 90.0,
            durationMinutes: 60,
            popular: true,
            imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&h=400&fit=crop',
          },
          {
            name: 'Corte Degradê / Fade Moderno',
            category: 'CORTE',
            description: 'Degradê na zero ou navalha, acabamento milimétrico e finalização.',
            price: 55.0,
            durationMinutes: 45,
            popular: true,
            imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&h=400&fit=crop',
          },
          {
            name: 'Barba com Toalha Quente',
            category: 'BARBA',
            description: 'Modelagem da barba com navalhete, hidratação de pele e toalha quente.',
            price: 45.0,
            durationMinutes: 35,
            popular: true,
            imageUrl: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=600&h=400&fit=crop',
          },
          {
            name: 'Pigmentação de Barba',
            category: 'PIGMENTACAO',
            description: 'Técnica que preenche falhas, realça a densidade da barba e deixa contorno nítido.',
            price: 40.0,
            durationMinutes: 30,
            popular: true,
            imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&h=400&fit=crop',
          },
          {
            name: 'Pigmentação Capilar / Disfarce HD',
            category: 'PIGMENTACAO',
            description: 'Realce e definição para cortes degradê disfarçando áreas ralas.',
            price: 50.0,
            durationMinutes: 35,
            popular: false,
            imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&h=400&fit=crop',
          },
        ],
      });
    }

    isInitialized = true;
    console.log('✅ Banco de dados PostgreSQL verificado e populado com sucesso!');
  } catch (error) {
    console.error('Erro na auto-inicialização do banco:', error);
  }
}
