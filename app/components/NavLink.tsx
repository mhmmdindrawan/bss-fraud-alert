// app/components/NavLink.tsx
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LucideIcon } from 'lucide-react';

interface NavLinkProps {
  href: string;
  icon: LucideIcon;
  label: string;
  description?: string;
  isCollapsed?: boolean;
  onClick?: () => void;
}

export default function NavLink({
  href,
  icon: Icon,
  label,
  description,
  isCollapsed = false,
  onClick
}: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
    // Dispatch route change event for sidebar
    window.dispatchEvent(new Event('routeChange'));
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`
        flex items-center gap-3 px-3 py-2.5 sm:py-3 text-sm font-medium rounded-lg 
        transition-all duration-200 group relative touch-target
        ${isCollapsed ? 'justify-center px-2' : ''}
        ${isActive
          ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-900 font-semibold border-l-4 border-blue-600 shadow-sm'
          : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-900 hover:font-medium'
        }
      `}
      title={isCollapsed ? label : undefined}
      aria-label={isCollapsed ? label : undefined}
    >
      <Icon 
        className={`
          flex-shrink-0 transition-all duration-200
          ${isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-blue-600'}
          ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4 sm:w-5 sm:h-5'}
        `} 
      />
      
      {!isCollapsed && (
        <div className="flex-1 min-w-0">
          <div className="text-sm sm:text-base font-medium truncate">
            {label}
          </div>
          {description && (
            <div className="text-xs text-gray-500 truncate mt-0.5">
              {description}
            </div>
          )}
        </div>
      )}
      
      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
          <div className="font-medium">{label}</div>
          {description && (
            <div className="text-xs text-gray-300 mt-1">{description}</div>
          )}
          {/* Arrow */}
          <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45"></div>
        </div>
      )}

      {/* Active indicator for collapsed state */}
      {isCollapsed && isActive && (
        <div className="absolute -right-1 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-blue-600 rounded-l-full"></div>
      )}
    </Link>
  );
}