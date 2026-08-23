import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { ensureDatabaseReady } from '@/lib/init-db';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS = {
  id: 'main-settings',
  heroBadge: 'Mazzoni Barbershop • Estilo & Precisão',
  heroTitle: 'ELEVE SEU ESTILO AO NÍVEL MÁXIMO',
  heroSubtitle: 'Especialistas em Cortes Modernos, Barba Alinhada e Pigmentação de Alta Definição.',
  stat1Number: '10k+',
  stat1Label: 'Cortes Realizados',
  stat2Number: 'Premium',
  stat2Label: 'Experiência Única',
  stat3Number: '100%',
  stat3Label: 'Pontualidade',
  stat4Number: 'Online',
  stat4Label: 'Agendamento 24h',
  comfortTitle: 'Conforto & Cortesia',
  comfortText: 'Ambiente climatizado e café cortesia em um espaço moderno pensado para o seu conforto.',
  address: 'Mazzoni Barbershop',
  phone: '(11) 99999-8888',
  whatsapp: '5511999998888',
  instagram: 'https://www.instagram.com/mazzoni_barbers/',
};

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseReady();

    const rows: any = await prisma.$queryRawUnsafe(`
      SELECT * FROM "SiteSetting" WHERE "id" = 'main-settings' LIMIT 1
    `).catch(() => []);

    if (rows && rows.length > 0) {
      return NextResponse.json({ settings: rows[0] });
    }

    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  } catch (error) {
    console.error('Erro ao buscar configurações do site:', error);
    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await ensureDatabaseReady();

    const session = getUserFromRequest(req);
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Acesso restrito ao administrador.' }, { status: 403 });
    }

    const body = await req.json();

    const {
      heroBadge,
      heroTitle,
      heroSubtitle,
      stat1Number,
      stat1Label,
      stat2Number,
      stat2Label,
      stat3Number,
      stat3Label,
      stat4Number,
      stat4Label,
      comfortTitle,
      comfortText,
      address,
      phone,
      whatsapp,
      instagram,
    } = body;

    await prisma.$executeRawUnsafe(`
      INSERT INTO "SiteSetting" (
        "id", "heroBadge", "heroTitle", "heroSubtitle",
        "stat1Number", "stat1Label", "stat2Number", "stat2Label",
        "stat3Number", "stat3Label", "stat4Number", "stat4Label",
        "comfortTitle", "comfortText",
        "address", "phone", "whatsapp", "instagram", "updatedAt"
      ) VALUES (
        'main-settings', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, CURRENT_TIMESTAMP
      )
      ON CONFLICT ("id") DO UPDATE SET
        "heroBadge" = EXCLUDED."heroBadge",
        "heroTitle" = EXCLUDED."heroTitle",
        "heroSubtitle" = EXCLUDED."heroSubtitle",
        "stat1Number" = EXCLUDED."stat1Number",
        "stat1Label" = EXCLUDED."stat1Label",
        "stat2Number" = EXCLUDED."stat2Number",
        "stat2Label" = EXCLUDED."stat2Label",
        "stat3Number" = EXCLUDED."stat3Number",
        "stat3Label" = EXCLUDED."stat3Label",
        "stat4Number" = EXCLUDED."stat4Number",
        "stat4Label" = EXCLUDED."stat4Label",
        "comfortTitle" = EXCLUDED."comfortTitle",
        "comfortText" = EXCLUDED."comfortText",
        "address" = EXCLUDED."address",
        "phone" = EXCLUDED."phone",
        "whatsapp" = EXCLUDED."whatsapp",
        "instagram" = EXCLUDED."instagram",
        "updatedAt" = CURRENT_TIMESTAMP;
    `,
      heroBadge || DEFAULT_SETTINGS.heroBadge,
      heroTitle || DEFAULT_SETTINGS.heroTitle,
      heroSubtitle || DEFAULT_SETTINGS.heroSubtitle,
      stat1Number || DEFAULT_SETTINGS.stat1Number,
      stat1Label || DEFAULT_SETTINGS.stat1Label,
      stat2Number || DEFAULT_SETTINGS.stat2Number,
      stat2Label || DEFAULT_SETTINGS.stat2Label,
      stat3Number || DEFAULT_SETTINGS.stat3Number,
      stat3Label || DEFAULT_SETTINGS.stat3Label,
      stat4Number || DEFAULT_SETTINGS.stat4Number,
      stat4Label || DEFAULT_SETTINGS.stat4Label,
      comfortTitle || DEFAULT_SETTINGS.comfortTitle,
      comfortText || DEFAULT_SETTINGS.comfortText,
      address || DEFAULT_SETTINGS.address,
      phone || DEFAULT_SETTINGS.phone,
      whatsapp || DEFAULT_SETTINGS.whatsapp,
      instagram || DEFAULT_SETTINGS.instagram
    );

    return NextResponse.json({
      message: 'Configurações do site salvas com sucesso!',
    });
  } catch (error: any) {
    console.error('Erro ao salvar configurações do site:', error);
    return NextResponse.json(
      { error: 'Falha ao salvar configurações do site.' },
      { status: 500 }
    );
  }
}
