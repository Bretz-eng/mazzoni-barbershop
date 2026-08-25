import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';
import { cleanPhoneDigits, formatPhoneNumber } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, phone } = body;

    if (!name || !email || !password || !phone) {
      return NextResponse.json(
        { error: 'Por favor, preencha todos os campos obrigatórios.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'A senha deve conter no mínimo 6 caracteres.' },
        { status: 400 }
      );
    }

    // Check if user exists
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Este e-mail já está cadastrado no sistema.' },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const formattedPhone = formatPhoneNumber(phone);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        phone: formattedPhone,
        role: 'CLIENT',
      },
    });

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
      message: 'Conta criada com sucesso!',
      user: sessionUser,
      token,
    });

    // Set cookie
    response.cookies.set('mazzoni_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Erro no registro:', error);
    return NextResponse.json(
      { error: 'Ocorreu um erro ao criar a conta. Tente novamente.' },
      { status: 500 }
    );
  }
}
