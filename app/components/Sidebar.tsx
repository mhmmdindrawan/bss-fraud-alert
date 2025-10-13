'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  FileText, 
  Settings, 
  Users, 
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import NavLink from './NavLink';

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ className = '', isOpen = false, onClose }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    { href: '/dashboard', icon: Home, label: 'Dashboard' },
    { href: '/dashboard/users', icon: Users, label: 'Users' },
    { href: '/dashboard/reports', icon: FileText, label: 'Reports' },
    { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById('sidebar');
      const target = event.target as Node;
      
      if (isOpen && sidebar && !sidebar.contains(target)) {
        onClose?.();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        onClose?.();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [onClose]);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar"
        className={`
          fixed lg:static top-0 left-0 z-40 
          h-screen-vh bg-white border-r border-gray-200 overflow-y-auto
          transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'lg:w-16' : 'lg:w-[280px]'}
          w-[280px]
          ${className}
        `}
        aria-label="Main navigation"
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-lg-em border-b border-gray-200">
          {!isCollapsed && (
            <h2 className="text-lg-rem font-semibold text-gray-900">
              Navigation
            </h2>
          )}
          
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden p-sm-em rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 touch-target transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop collapse button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="mobile-nav-hide p-sm-em rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 touch-target transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto py-lg-em" role="navigation">
          <ul className="space-y-1 px-md-em" role="menubar">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <li key={item.href} role="none">
                  <NavLink
                    href={item.href}
                    className={`
                      group flex items-center px-md-em py-md-em text-sm-rem font-medium rounded-md
                      transition-all duration-200 touch-target
                      ${isActive 
                        ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500' 
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                      }
                      ${isCollapsed ? 'justify-center' : 'justify-start'}
                      focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-inset
                    `}
                    onClick={() => {
                      // Close mobile menu when navigating
                      if (window.innerWidth < 1024) {
                        onClose?.();
                      }
                    }}
                    role="menuitem"
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon 
                      className={`
                        h-5 w-5 flex-shrink-0
                        ${isActive ? 'text-primary-600' : 'text-gray-500 group-hover:text-gray-700'}
                        ${isCollapsed ? '' : 'mr-3'}
                      `}
                      aria-hidden="true"
                    />
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                    
                    {/* Active indicator */}
                    {isActive && (
                      <div 
                        className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500 rounded-r-md"
                        aria-hidden="true"
                      />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-gray-200 p-lg-em">
          {!isCollapsed ? (
            <div className="text-xs-rem text-gray-500 text-center">
              <p>BSS Fraud Alert v1.0</p>
              <p className="mt-1">© 2024 BSS</p>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-xs-rem font-semibold text-primary-600">BSS</span>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);


  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar"
        className={`
          ${className}
          fixed lg:static inset-y-0 left-0 z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isCollapsed ? 'w-16' : 'w-64'}
          bg-white border-r border-gray-200
          transition-all duration-300 ease-in-out
          flex flex-col
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">BSS</span>
              </div>
              <span className="font-semibold text-gray-900">Fraud Alert</span>
            </div>
          )}
          
          {/* Mobile close button */}
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop collapse button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:block p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              isActive={pathname === item.href}
              isCollapsed={isCollapsed}
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          {!isCollapsed ? (
            <div className="text-xs text-gray-500 text-center">
              <p>BSS Fraud Alert System</p>
              <p>v1.0.0</p>
            </div>
          ) : (
            <div className="w-8 h-8 bg-gray-100 rounded-lg mx-auto flex items-center justify-center">
              <span className="text-xs text-gray-500 font-mono">v1</span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}