import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { comparePassword, signToken, hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Informe e-mail e senha para continuar.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    // Se o banco estiver vazio e for o admin de demonstração, cria automaticamente
    if (!user && cleanEmail === 'admin@mazzoni.com') {
      const usersCount = await prisma.user.count().catch(() => 0);
      if (usersCount === 0) {
        const adminPass = await hashPassword('admin123');
        user = await prisma.user.create({
          data: {
            name: 'Lucas Mazzoni (Admin)',
            email: 'admin@mazzoni.com',
            password: adminPass,
            phone: '(11) 99999-8888',
            role: 'ADMIN',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
          },
        });
      }
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Credenciais inválidas. Verifique seu e-mail e senha.' },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Credenciais inválidas. Verifique seu e-mail e senha.' },
        { status: 401 }
      );
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role as 'CLIENT' | 'BARBER' | 'ADMIN',
      avatar: user.avatar,
    };

    const token = signToken(sessionUser);

    const response = NextResponse.json({
      message: 'Login realizado com sucesso!',
      user: sessionUser,
      token,
    });

    response.cookies.set('mazzoni_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Erro no login:', error);
    return NextResponse.json(
      {
        error: 'Erro de conexão com o banco de dados. Verifique se a variável DATABASE_URL do PostgreSQL está configurada no Railway.',
        details: error?.message || 'Database connection error',
      },
      { status: 500 }
    );
  }
}
