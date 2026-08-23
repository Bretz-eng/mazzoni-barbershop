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
        "diffTitle" TEXT DEFAULT 'Mais que um corte, uma experiência exclusiva',
        "diffSubtitle" TEXT DEFAULT 'Por que escolher a Mazzoni?',
        "diff1Title" TEXT DEFAULT 'Visagismo Personalizado',
        "diff1Text" TEXT DEFAULT 'Analisamos a geometria do seu rosto e o tipo de cabelo para criar um corte sob medida que valorize seus traços.',
        "diff2Title" TEXT DEFAULT 'Pigmentação de Alta Definição',
        "diff2Text" TEXT DEFAULT 'Preenchimento de falhas de barba e acabamento degradê impecável com produtos hipoalergênicos e longa durabilidade.',
        "diff3Title" TEXT DEFAULT 'Conforto & Cortesia',
        "diff3Text" TEXT DEFAULT 'Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.',
        "hoursWeekday" TEXT DEFAULT '09:00 às 20:00',
        "hoursSaturday" TEXT DEFAULT '09:00 às 19:00',
        "hoursSunday" TEXT DEFAULT 'Fechado',
        "footerAbout" TEXT DEFAULT 'Tradição, estilo e sofisticação no coração da cidade. Especialistas em visagismo masculino, cortes clássicos e modernos, tratamentos de barba e pigmentação de alta definição.',
        "ctaTitle" TEXT DEFAULT 'Pronto para Renovar o Visual?',
        "ctaSubtitle" TEXT DEFAULT 'Garanta seu horário com poucos cliques. Escolha o serviço, selecione seu barbeiro e receba a confirmação instantânea no seu WhatsApp.',
        "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);

    // Garantir adição de colunas extras caso a tabela já tenha sido criada anteriormente
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diffTitle" TEXT DEFAULT 'Mais que um corte, uma experiência exclusiva'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diffSubtitle" TEXT DEFAULT 'Por que escolher a Mazzoni?'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diff1Title" TEXT DEFAULT 'Visagismo Personalizado'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diff1Text" TEXT DEFAULT 'Analisamos a geometria do seu rosto e o tipo de cabelo para criar um corte sob medida que valorize seus traços.'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diff2Title" TEXT DEFAULT 'Pigmentação de Alta Definição'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diff2Text" TEXT DEFAULT 'Preenchimento de falhas de barba e acabamento degradê impecável com produtos hipoalergênicos e longa durabilidade.'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diff3Title" TEXT DEFAULT 'Conforto & Cortesia'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "diff3Text" TEXT DEFAULT 'Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "hoursWeekday" TEXT DEFAULT '09:00 às 20:00'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "hoursSaturday" TEXT DEFAULT '09:00 às 19:00'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "hoursSunday" TEXT DEFAULT 'Fechado'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "footerAbout" TEXT DEFAULT 'Tradição, estilo e sofisticação no coração da cidade. Especialistas em visagismo masculino, cortes clássicos e modernos, tratamentos de barba e pigmentação de alta definição.'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "ctaTitle" TEXT DEFAULT 'Pronto para Renovar o Visual?'; EXCEPTION WHEN duplicate_column THEN END;
        BEGIN ALTER TABLE "SiteSetting" ADD COLUMN "ctaSubtitle" TEXT DEFAULT 'Garanta seu horário com poucos cliques. Escolha o serviço, selecione seu barbeiro e receba a confirmação instantânea no seu WhatsApp.'; EXCEPTION WHEN duplicate_column THEN END;
      END $$;
    `).catch(() => null);

    // Habilitar domingo para todos os barbeiros e atualizar exibição de horário
    await prisma.$executeRawUnsafe(`
      UPDATE "Barber" SET "workingDays" = '0,1,2,3,4,5,6' WHERE "workingDays" NOT LIKE '%0%';
    `).catch(() => null);

    await prisma.$executeRawUnsafe(`
      UPDATE "SiteSetting" SET "hoursSunday" = '08:00 às 12:00' WHERE "hoursSunday" = 'Fechado';
    `).catch(() => null);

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
          "address", "phone", "whatsapp", "instagram",
          "diffTitle", "diffSubtitle", "diff1Title", "diff1Text",
          "diff2Title", "diff2Text", "diff3Title", "diff3Text",
          "hoursWeekday", "hoursSaturday", "hoursSunday", "footerAbout",
          "ctaTitle", "ctaSubtitle"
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
          'https://www.instagram.com/mazzoni_barbers/',
          'Mais que um corte, uma experiência exclusiva',
          'Por que escolher a Mazzoni?',
          'Visagismo Personalizado',
          'Analisamos a geometria do seu rosto e o tipo de cabelo para criar um corte sob medida que valorize seus traços.',
          'Pigmentação de Alta Definição',
          'Preenchimento de falhas de barba e acabamento degradê impecável com produtos hipoalergênicos e longa durabilidade.',
          'Conforto & Cortesia',
          'Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.',
          '09:00 às 20:00',
          '09:00 às 19:00',
          'Fechado',
          'Tradição, estilo e sofisticação no coração da cidade. Especialistas em visagismo masculino, cortes clássicos e modernos, tratamentos de barba e pigmentação de alta definição.',
          'Pronto para Renovar o Visual?',
          'Garanta seu horário com poucos cliques. Escolha o serviço, selecione seu barbeiro e receba a confirmação instantânea no seu WhatsApp.'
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
