// app/api/auth/verify/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    console.log('🔍 Verify - Token from cookie:', token ? token.substring(0, 20) + '...' : 'NOT FOUND');

    if (!token) {
      return NextResponse.json(
        { valid: false, message: 'Token tidak ditemukan' },
        { status: 401 }
      );
    }

    // Forward token ke backend
    const response = await fetch(`${BACKEND_URL}/api/auth/verify`, {
      method: 'GET',
      headers: {
        'Cookie': `auth_token=${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    const data = await response.json();
    console.log('📥 Backend verify response:', data);

    if (!response.ok) {
      return NextResponse.json(
        { valid: false, message: data.message || 'Token tidak valid' },
        { status: response.status }
      );
    }

    return NextResponse.json({
      valid: true,
      user: data.user,
    });

  } catch (error) {
    console.error('Verify token error:', error);
    return NextResponse.json(
      { valid: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}