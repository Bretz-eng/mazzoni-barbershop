import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = getUserFromRequest(req);
    if (!session || (session.role !== 'ADMIN' && session.role !== 'BARBER')) {
      return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // 1. Total de agendamentos para hoje
    const todayAppointments = await prisma.appointment.findMany({
      where: { date: todayStr },
      include: { service: true, barber: true },
    });

    const todayCount = todayAppointments.length;
    const todayConfirmed = todayAppointments.filter((a) => a.status === 'CONFIRMED').length;
    const todayCompleted = todayAppointments.filter((a) => a.status === 'COMPLETED').length;

    // 2. Faturamento estimado do dia
    const todayRevenue = todayAppointments
      .filter((a) => a.status !== 'CANCELLED')
      .reduce((sum, a) => sum + (a.service?.price || 0), 0);

    // 3. Faturamento total acumulado (confirmados + concluídos)
    const allValidAppointments = await prisma.appointment.findMany({
      where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
      include: { service: true },
    });

    const totalRevenue = allValidAppointments.reduce(
      (sum, a) => sum + (a.service?.price || 0),
      0
    );

    // 4. Total de clientes cadastrados
    const totalClients = await prisma.user.count({
      where: { role: 'CLIENT' },
    });

    // 5. Total de agendamentos no sistema
    const totalAppointments = await prisma.appointment.count();

    return NextResponse.json({
      todayCount,
      todayConfirmed,
      todayCompleted,
      todayRevenue,
      totalRevenue,
      totalClients,
      totalAppointments,
      todayAppointments,
    });
  } catch (error) {
    console.error('Erro ao buscar métricas:', error);
    return NextResponse.json(
      { error: 'Erro ao gerar métricas do dashboard.' },
      { status: 500 }
    );
  }
}
