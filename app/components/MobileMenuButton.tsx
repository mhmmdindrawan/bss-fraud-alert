// app/components/MobileMenuButton.tsx
"use client";

import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function MobileMenuButton() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggle = () => {
    if (typeof window !== 'undefined') {
      // Dispatch custom event to toggle sidebar
      window.dispatchEvent(new CustomEvent('toggleSidebar'));
    }
  };

  if (!mounted) return null;

  return (
    <button
      onClick={handleToggle}
      className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
      aria-label="Toggle menu"
    >
      <Menu className="w-5 h-5" />
    </button>
  );
}