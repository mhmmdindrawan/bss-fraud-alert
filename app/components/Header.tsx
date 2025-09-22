import { cookies } from 'next/headers';
import { verify } from 'jsonwebtoken';
import { UserCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

// 1. Impor komponen tombol logout yang baru
import LogoutButton from './LogoutButton';

// Header tetap menjadi Server Component untuk mengambil data username dengan aman
export default async function Header() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  let username = 'Guest';

  if (token) {
    try {
      const decoded = verify(token, process.env.JWT_SECRET || 'your-super-secret-key') as { username: string };
      username = decoded.username;
    } catch (error) {
      console.error('Invalid token:', error);
    }
  }

  return (
    <header className="flex items-center justify-between p-4 bg-white border-b sticky top-0 z-10">
      {/* Kiri: Logo BSS Parking dan Nama Aplikasi */}
      <div className="flex items-center space-x-2">
        <Link href="/dashboard" className="flex items-center">
          {/* <Image 
            src="/bss-logo.png" 
            alt="BSS Parking Logo" 
            width={100}
            height={35}
            priority
            className="mr-2" */}
         
          <span className="hidden text-lg font-semibold text-gray-800 md:block">Fraud Alert</span>
        </Link>
      </div>
      
      {/* Kanan: Info User & Logout */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center">
          <UserCircle className="w-6 h-6 mr-2 text-gray-500" />
          <span className="hidden text-sm font-medium text-gray-700 sm:block">
            {username}
          </span>
        </div>
        
        {/* 3. <form> diganti dengan komponen <LogoutButton> */}
        <LogoutButton />
        
      </div>
    </header>
  );
}