'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// Navigation Types
export interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: NavItem[];
  disabled?: boolean;
  badge?: string | number;
  external?: boolean;
}

interface NavigationProps {
  items: NavItem[];
  orientation?: 'horizontal' | 'vertical';
  variant?: 'primary' | 'secondary' | 'sidebar';
  className?: string;
  onItemClick?: (item: NavItem) => void;
}

// Main Navigation Component
export const AccessibleNavigation: React.FC<NavigationProps> = ({
  items,
  orientation = 'horizontal',
  variant = 'primary',
  className,
  onItemClick,
}) => {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const isActive = (item: NavItem): boolean => {
    if (item.href === pathname) return true;
    if (item.children) {
      return item.children.some(child => isActive(child));
    }
    return false;
  };

  const renderNavItem = (item: NavItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const active = isActive(item);

    const itemContent = (
      <>
        {item.icon && (
          <item.icon 
            className={cn(
              'nav-icon',
              'w-5 h-5',
              {
                'text-primary-600': active && variant === 'primary',
                'text-white': active && variant === 'secondary',
                'text-gray-600': !active,
              }
            )}
            aria-hidden="true"
          />
        )}
        
        <span className="nav-label flex-1">{item.label}</span>
        
        {item.badge && (
          <span 
            className={cn(
              'nav-badge',
              'px-2 py-1 text-xs rounded-full',
              {
                'bg-primary-100 text-primary-800': variant === 'primary',
                'bg-white bg-opacity-20 text-white': variant === 'secondary',
                'bg-gray-100 text-gray-800': variant === 'sidebar',
              }
            )}
            aria-label={`${item.badge} notifications`}
          >
            {item.badge}
          </span>
        )}
        
        {hasChildren && (
          <button
            type="button"
            className={cn(
              'nav-toggle',
              'p-1 rounded',
              'focus-enhanced',
              'hover:bg-gray-100',
              {
                'hover:bg-white hover:bg-opacity-10': variant === 'secondary',
              }
            )}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleExpanded(item.id);
            }}
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.label} menu`}
          >
            {orientation === 'horizontal' ? (
              <ChevronDown 
                className={cn(
                  'w-4 h-4 transition-transform',
                  { 'rotate-180': isExpanded }
                )}
              />
            ) : (
              <ChevronRight 
                className={cn(
                  'w-4 h-4 transition-transform',
                  { 'rotate-90': isExpanded }
                )}
              />
            )}
          </button>
        )}
      </>
    );

    const itemClasses = cn(
      'nav-item',
      'flex items-center gap-sm-em',
      'px-md-em py-sm-em',
      'rounded-md',
      'transition-colors',
      'focus-enhanced',
      {
        // Active states
        'bg-primary-100 text-primary-900': active && variant === 'primary',
        'bg-white bg-opacity-20 text-white': active && variant === 'secondary',
        'bg-gray-100 text-gray-900': active && variant === 'sidebar',
        
        // Hover states
        'hover:bg-gray-100': !active && variant === 'primary',
        'hover:bg-white hover:bg-opacity-10': !active && variant === 'secondary',
        'hover:bg-gray-50': !active && variant === 'sidebar',
        
        // Disabled state
        'opacity-50 cursor-not-allowed': item.disabled,
        'cursor-pointer': !item.disabled,
        
        // Level indentation for nested items
        'ml-lg-em': level > 0 && orientation === 'vertical',
      }
    );

    return (
      <li key={item.id} role="none">
        {item.href && !item.disabled ? (
          <Link
            href={item.href}
            className={itemClasses}
            onClick={() => onItemClick?.(item)}
            aria-current={active ? 'page' : undefined}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
          >
            {itemContent}
          </Link>
        ) : (
          <div
            className={itemClasses}
            role={hasChildren ? 'button' : undefined}
            tabIndex={hasChildren && !item.disabled ? 0 : undefined}
            onClick={() => {
              if (hasChildren && !item.disabled) {
                toggleExpanded(item.id);
              }
              onItemClick?.(item);
            }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && hasChildren && !item.disabled) {
                e.preventDefault();
                toggleExpanded(item.id);
              }
            }}
            aria-expanded={hasChildren ? isExpanded : undefined}
          >
            {itemContent}
          </div>
        )}
        
        {/* Submenu */}
        {hasChildren && isExpanded && (
          <ul
            className={cn(
              'nav-submenu',
              {
                'ml-lg-em mt-xs-em space-y-xs-em': orientation === 'vertical',
                'absolute top-full left-0 mt-xs-em bg-white shadow-lg rounded-md border py-sm-em min-w-48 z-50': orientation === 'horizontal',
              }
            )}
            role="menu"
            aria-label={`${item.label} submenu`}
          >
            {item.children.map(child => renderNavItem(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <nav
      className={cn(
        'accessible-navigation',
        {
          'flex': orientation === 'horizontal',
          'space-y-xs-em': orientation === 'vertical',
        },
        className
      )}
      role="navigation"
      aria-label="Main navigation"
    >
      <ul
        className={cn(
          'nav-list',
          {
            'flex gap-sm-em': orientation === 'horizontal',
            'space-y-xs-em': orientation === 'vertical',
          }
        )}
        role="menubar"
      >
        {items.map(item => renderNavItem(item))}
      </ul>
    </nav>
  );
};

// Breadcrumb Component
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  className?: string;
}

export const AccessibleBreadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  separator = '/',
  className,
}) => {
  return (
    <nav
      className={cn('breadcrumb', className)}
      role="navigation"
      aria-label="Breadcrumb"
    >
      <ol className="flex items-center space-x-sm-em text-sm-rem">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          
          return (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <span 
                  className="breadcrumb-separator text-gray-400 mx-sm-em"
                  aria-hidden="true"
                >
                  {separator}
                </span>
              )}
              
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="breadcrumb-link text-primary-600 hover:text-primary-800 focus-enhanced rounded"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    'breadcrumb-current',
                    {
                      'text-gray-900 font-medium': isLast,
                      'text-gray-600': !isLast,
                    }
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

// Tab Navigation Component
interface TabItem {
  id: string;
  label: string;
  content?: React.ReactNode;
  disabled?: boolean;
  badge?: string | number;
}

interface TabNavigationProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
}

export const AccessibleTabNavigation: React.FC<TabNavigationProps> = ({
  tabs,
  activeTab,
  onTabChange,
  variant = 'default',
  className,
}) => {
  const tabListRef = useRef<HTMLDivElement>(null);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent, tabId: string) => {
    const currentIndex = tabs.findIndex(tab => tab.id === tabId);
    let nextIndex = currentIndex;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        nextIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'Home':
        e.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    const nextTab = tabs[nextIndex];
    if (nextTab && !nextTab.disabled) {
      onTabChange(nextTab.id);
      
      // Focus the next tab
      const tabElement = tabListRef.current?.querySelector(
        `[data-tab-id="${nextTab.id}"]`
      ) as HTMLElement;
      tabElement?.focus();
    }
  };

  const variantClasses = {
    default: 'border-b border-gray-200',
    pills: 'bg-gray-100 rounded-lg p-1',
    underline: 'border-b-2 border-transparent',
  };

  const tabClasses = {
    default: {
      base: 'px-md-em py-sm-em border-b-2 border-transparent hover:border-gray-300 focus-enhanced',
      active: 'border-primary-500 text-primary-600',
      inactive: 'text-gray-500 hover:text-gray-700',
    },
    pills: {
      base: 'px-md-em py-sm-em rounded-md focus-enhanced',
      active: 'bg-white text-gray-900 shadow-sm',
      inactive: 'text-gray-600 hover:text-gray-900 hover:bg-white hover:bg-opacity-50',
    },
    underline: {
      base: 'px-md-em py-sm-em border-b-2 border-transparent hover:border-gray-300 focus-enhanced',
      active: 'border-primary-500 text-primary-600',
      inactive: 'text-gray-500 hover:text-gray-700',
    },
  };

  return (
    <div className={cn('tab-navigation', className)}>
      <div
        ref={tabListRef}
        className={cn('tab-list flex', variantClasses[variant])}
        role="tablist"
        aria-label="Tab navigation"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const classes = tabClasses[variant];
          
          return (
            <button
              key={tab.id}
              data-tab-id={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              className={cn(
                'tab-button',
                'flex items-center gap-sm-em',
                'font-medium transition-colors',
                classes.base,
                {
                  [classes.active]: isActive,
                  [classes.inactive]: !isActive,
                  'opacity-50 cursor-not-allowed': tab.disabled,
                }
              )}
              onClick={() => !tab.disabled && onTabChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, tab.id)}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span 
                  className="tab-badge px-2 py-1 text-xs bg-gray-200 text-gray-800 rounded-full"
                  aria-label={`${tab.badge} items`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="tab-panels mt-md-em">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`tabpanel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            hidden={tab.id !== activeTab}
            className="tab-panel focus-enhanced"
            tabIndex={0}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
};