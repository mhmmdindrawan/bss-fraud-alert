'use client';

import { useState, useEffect } from 'react';
import { Bell, Menu, User, LogOut, X } from 'lucide-react';
import { useAuth } from '@/app/contexts/AuthContext';
import LogoutButton from './LogoutButton';

interface HeaderProps {
  className?: string;
  onMenuToggle?: () => void;
  isMobileMenuOpen?: boolean;
}

export default function Header({ className = '', onMenuToggle, isMobileMenuOpen = false }: HeaderProps) {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.profile-dropdown')) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isProfileOpen]);

  // Close profile dropdown on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isProfileOpen]);

  return (
    <header className={`bg-white border-b border-gray-200 sticky top-0 z-40 ${className}`}>
      <div className="responsive-container">
        <div className="flex items-center justify-between nav-scalable">
          {/* Mobile menu button */}
          <button 
            onClick={onMenuToggle}
            className="lg:hidden p-md-em rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 touch-target transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>

          {/* Logo/Brand */}
          <div className="flex items-center">
            <h1 className="text-fluid-lg font-semibold text-gray-900 lg:text-fluid-xl">
              BSS Fraud Alert
            </h1>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-sm-em">
            {/* Notifications */}
            <button 
              className="p-md-em rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 touch-target relative transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span 
                className="absolute -top-1 -right-1 h-4 w-4 bg-error-500 text-white text-xs rounded-full flex items-center justify-center"
                aria-label="3 unread notifications"
              >
                3
              </span>
            </button>

            {/* Profile dropdown */}
            <div className="relative profile-dropdown">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-sm-em p-md-em rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 touch-target transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label="User menu"
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
              >
                <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-primary-600" />
                </div>
                <div className="tablet-nav-show text-left">
                  <p className="text-sm-rem font-medium text-gray-900">
                    {user?.email || 'User'}
                  </p>
                  <p className="text-xs-rem text-gray-500">Administrator</p>
                </div>
              </button>

              {/* Dropdown menu */}
              {isProfileOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50 animate-slide-down"
                  role="menu"
                  aria-orientation="vertical"
                >
                  <div className="py-1">
                    <div className="px-lg-em py-md-em border-b border-gray-100">
                      <p className="text-sm-rem font-medium text-gray-900">
                        {user?.email || 'User'}
                      </p>
                      <p className="text-xs-rem text-gray-500">Administrator</p>
                    </div>
                    <LogoutButton 
                      className="w-full text-left px-lg-em py-md-em text-sm-rem text-gray-700 hover:bg-gray-100 flex items-center gap-sm-em transition-colors duration-200 focus:outline-none focus:bg-gray-100"
                      role="menuitem"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </LogoutButton>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}