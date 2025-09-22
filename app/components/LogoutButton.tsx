// components/LogoutButton.tsx

"use client";

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const logoutToast = toast.loading('Logging out...');
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Logout berhasil!', { id: logoutToast });
      
      router.push('/login');
      router.refresh();
    } catch (error) {
      toast.error('Logout gagal.', { id: logoutToast });
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center p-2 text-sm text-red-600 rounded-full hover:bg-red-100"
    >
      <LogOut size={20} />
    </button>
  );
}