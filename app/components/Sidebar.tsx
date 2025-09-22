"use client";

import Image from 'next/image';
import { useState } from 'react';
import { ShieldAlert, BarChart3, Settings, X, Menu } from 'lucide-react';
import NavLink from './NavLink';

export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Tombol Menu untuk Mobile */}
            <button
                className="fixed z-40 p-2 text-gray-500 bg-white rounded-md top-4 left-4 md:hidden"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 z-30 h-full bg-white shadow-lg w-64 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:z-auto`}>

                <div className="flex items-center p-6 border-b">
                    <a href="/dashboard" className="flex items-center">
                        <Image
                            src="/bss-logo.svg"
                            alt="BSS Parking Logo"
                            width={100}
                            height={35}
                            priority
                            className="mr-2"
                        />
                        <span className="text-sm font-semibold text-gray-800 leading-tight">
                            Fraud Alert <br /> System
                        </span>
                    </a>
                </div>

                <nav className="p-4">
                    <ul>
                        <li>
                            <NavLink href="/dashboard">
                                <ShieldAlert className="mr-3" />
                                Alerts
                            </NavLink>
                        </li>
                        <li>
                            <NavLink href="/dashboard/reports">
                                <BarChart3 className="mr-3" />
                                Reports
                            </NavLink>
                        </li>
                        <li>
                            <NavLink href="/dashboard/settings">
                                <Settings className="mr-3" />
                                Settings
                            </NavLink>
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* Overlay untuk mobile saat sidebar terbuka */}
            {isOpen && <div className="fixed inset-0 z-20 bg-black opacity-50 md:hidden" onClick={() => setIsOpen(false)}></div>}
        </>
    );
}