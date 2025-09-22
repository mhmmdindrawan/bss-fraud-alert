// app/api/auth/logout/route.ts

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    // Ambil cookie store terlebih dahulu dengan 'await'
    const cookieStore = await cookies(); 
    
    // Baru panggil .set() pada hasilnya
    cookieStore.set('auth_token', '', {
      httpOnly: true,
      expires: new Date(0),
      path: '/',
    });

    return NextResponse.json({ message: 'Logout berhasil' });
  } catch (error) {
    return NextResponse.json({ message: 'Logout gagal' }, { status: 500 });
  }
}