import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { formatPhoneNumber, formatDatePtBR } from '@/lib/utils';
import { generateWhatsAppLink } from '@/lib/whatsapp';
import { ensureDatabaseReady } from '@/lib/init-db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseReady();

    const session = getUserFromRequest(req);
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');
    const barberId = searchParams.get('barberId');
    const status = searchParams.get('status');
    const my = searchParams.get('my') === 'true';

    // Se for requisição dos agendamentos do próprio cliente
    if (my || (session && session.role === 'CLIENT')) {
      if (!session) {
        return NextResponse.json({ appointments: [] });
      }

      const appointments = await prisma.appointment.findMany({
        where: {
          OR: [
            { userId: session.id },
            { clientPhone: session.phone },
            { clientEmail: session.email },
          ],
        },
        include: {
          service: true,
          barber: true,
        },
        orderBy: [{ date: 'desc' }, { timeSlot: 'desc' }],
      });

      return NextResponse.json({ appointments });
    }

    // Se for requisição de administrador ou barbeiro
    if (session && (session.role === 'ADMIN' || session.role === 'BARBER')) {
      const whereClause: any = {};
      if (date && date !== 'ALL' && date.trim() !== '') {
        whereClause.date = date;
      }
      if (barberId && barberId !== 'ALL' && barberId.trim() !== '') {
        whereClause.barberId = barberId;
      }
      if (status && status !== 'ALL' && status.trim() !== '') {
        whereClause.status = status;
      }

      const appointments = await prisma.appointment.findMany({
        where: whereClause,
        include: {
          service: true,
          barber: true,
          user: {
            select: { id: true, name: true, email: true, phone: true },
          },
        },
        orderBy: [{ date: 'desc' }, { timeSlot: 'asc' }],
      });

      return NextResponse.json({ appointments });
    }

    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar agendamentos.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseReady();

    const session = getUserFromRequest(req);
    const body = await req.json();
    const {
      clientName,
      clientPhone,
      clientEmail,
      serviceId,
      barberId,
      date,
      timeSlot,
      notes,
    } = body;

    // Validação básica
    if (!clientName || !clientPhone || !serviceId || !barberId || !date || !timeSlot) {
      return NextResponse.json(
        { error: 'Por favor, preencha todos os campos obrigatórios para o agendamento.' },
        { status: 400 }
      );
    }

    // Validar se serviço e barbeiro existem
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });
    if (!service) {
      return NextResponse.json({ error: 'Serviço selecionado não foi encontrado.' }, { status: 404 });
    }

    const barber = await prisma.barber.findUnique({
      where: { id: barberId },
    });
    if (!barber) {
      return NextResponse.json({ error: 'Barbeiro selecionado não foi encontrado.' }, { status: 404 });
    }

    // Verificar se já existe agendamento ativo no mesmo horário e barbeiro
    const existingConflict = await prisma.appointment.findFirst({
      where: {
        barberId,
        date,
        timeSlot,
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
    });

    if (existingConflict) {
      return NextResponse.json(
        { error: 'Este horário acabou de ser reservado por outro cliente. Por favor, escolha outro horário.' },
        { status: 409 }
      );
    }

    const formattedPhone = formatPhoneNumber(clientPhone);

    const appointment = await prisma.appointment.create({
      data: {
        clientName: clientName.trim(),
        clientPhone: formattedPhone,
        clientEmail: clientEmail?.trim() || session?.email || null,
        date,
        timeSlot,
        status: 'CONFIRMED',
        notes: notes?.trim() || null,
        userId: session?.id || null,
        serviceId,
        barberId,
      },
      include: {
        service: true,
        barber: true,
      },
    });

    // Buscar o número de WhatsApp configurado pelo Administrador no banco
    const settingsRows: any = await prisma.$queryRawUnsafe(`
      SELECT "whatsapp" FROM "SiteSetting" WHERE "id" = 'main-settings' LIMIT 1
    `).catch(() => []);

    const barbershopPhone =
      settingsRows && settingsRows.length > 0 && settingsRows[0]?.whatsapp
        ? settingsRows[0].whatsapp
        : process.env.NEXT_PUBLIC_BARBER_WHATSAPP || '5531991985648';

    const whatsappLink = generateWhatsAppLink(barbershopPhone, {
      clientName: appointment.clientName,
      clientPhone: appointment.clientPhone,
      serviceName: appointment.service.name,
      servicePrice: appointment.service.price,
      barberName: appointment.barber.name,
      dateFormatted: formatDatePtBR(appointment.date),
      timeSlot: appointment.timeSlot,
      notes: appointment.notes,
    });

    return NextResponse.json(
      {
        message: 'Agendamento confirmado com sucesso!',
        appointment,
        whatsappLink,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Erro ao criar agendamento:', error);
    return NextResponse.json(
      { error: 'Erro ao processar o agendamento.' },
      { status: 500 }
    );
  }
}
