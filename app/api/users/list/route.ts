// app/api/users/list/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    console.log('🔍 [Users List] Token:', token ? 'Found' : 'Not found');

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Token tidak ditemukan' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const backendUrl = `${BACKEND_URL}/api/users/list?${searchParams}`;
    
    console.log('🌐 [Users List] Fetching from:', backendUrl);

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Cookie': `auth_token=${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    console.log('📥 [Users List] Backend response status:', response.status);

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ [Users List] Backend error:', data);
      return NextResponse.json(
        { success: false, message: data.message || 'Gagal mengambil data user' },
        { status: response.status }
      );
    }

    console.log('✅ [Users List] Success, users count:', data.data?.length || 0);

    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ [Users List] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}