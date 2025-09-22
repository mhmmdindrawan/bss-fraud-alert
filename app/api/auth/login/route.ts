// app/api/auth/login/route.ts

import { NextResponse } from 'next/server';
import { sign } from 'jsonwebtoken';
import { cookies } from 'next/headers';

const SECRET_KEY = process.env.JWT_SECRET || 'your-super-secret-key';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Kita tetap ambil username dari inputan form
    const { username } = body; 

    // ---- BAGIAN YANG DIUBAH ----
    // Blok 'if' yang memeriksa username dan password dihapus.
    // Sekarang, kita akan langsung membuat token dengan username apa pun yang diberikan.
    // Jika tidak ada username yang diinput, kita beri nilai default 'DevUser'.
    const loginUsername = username || 'DevUser';
    // ---- SELESAI ----

    // Buat token JWT dengan username yang diinputkan
    const token = sign({ username: loginUsername }, SECRET_KEY, { expiresIn: '1h' });

    // Simpan token di cookie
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