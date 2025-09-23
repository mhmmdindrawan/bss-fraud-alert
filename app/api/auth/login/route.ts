// app/api/auth/login/route.ts

import { NextResponse } from 'next/server';
import { sign } from 'jsonwebtoken';
import { cookies } from 'next/headers';

const SECRET_KEY = process.env.JWT_SECRET || 'your-super-secret-key';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username } = body; 
    const loginUsername = username || 'DevUser';

    const token = sign({ username: loginUsername }, SECRET_KEY, { expiresIn: '1h' });
    const cookieStore = await cookies();
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600,
      path: '/',
    });

    return NextResponse.json({ message: 'Login berhasil (Mode Development)' });
  } catch (error) {
    return NextResponse.json({ message: 'Terjadi kesalahan server' }, { status: 500 });
  }
}