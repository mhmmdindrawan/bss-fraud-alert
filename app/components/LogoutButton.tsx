// app/components/LogoutButton.tsx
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
      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
      aria-label="Logout"
    >
      <LogOut className="w-5 h-5" />
    </button>
  );
}