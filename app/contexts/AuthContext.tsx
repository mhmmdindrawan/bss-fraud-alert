"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    status?: string;
    created_at?: string;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<User | null>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Backend API base URL - adjust this to match your backend server
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async (): Promise<User | null> => {
        try {
            setIsLoading(true);
            
            // Get token from localStorage
            const token = localStorage.getItem('auth_token');
            if (!token) {
                setUser(null);
                return null;
            }

            const response = await fetch(`${API_BASE_URL}/api/auth/verify`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                cache: 'no-store',
            });

            if (response.ok) {
                const data = await response.json();
                if (data.user) {
                    const userData: User = {
                        id: data.user.id,
                        email: data.user.email,
                        name: data.user.name || data.user.email.split('@')[0],
                        role: data.user.role,
                        status: data.user.status,
                        created_at: data.user.created_at,
                    };
                    setUser(userData);
                    return userData;
                }
            } else if (response.status === 401) {
                // Token expired or invalid
                localStorage.removeItem('auth_token');
                setUser(null);
                return null;
            }
            
            setUser(null);
            return null;
        } catch (error: unknown) {
            console.error('❌ Check auth error:', error);
            // If network error, don't clear user immediately
            if (error instanceof TypeError && error.message.includes('fetch')) {
                toast.error('Koneksi ke server bermasalah. Silakan coba lagi.');
            } else {
                setUser(null);
                localStorage.removeItem('auth_token');
            }
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string): Promise<void> => {
        try {
            setIsLoading(true);
            
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login gagal!');
            }

            // Store token in localStorage
            if (data.token) {
                localStorage.setItem('auth_token', data.token);
            }

            // Get user data after successful login
            const userData = await checkAuth();
            
            if (!userData) {
                throw new Error('Gagal memverifikasi user setelah login');
            }
            
            toast.success('Login berhasil!');
            
            // Redirect to dashboard
            setTimeout(() => {
                router.push('/dashboard');
                router.refresh();
            }, 100);
            
        } catch (error: unknown) {
            setIsLoading(false);
            const errorMessage = error instanceof Error ? error.message : 'Login gagal';
            
            // Handle specific error cases
            if (errorMessage.includes('fetch')) {
                toast.error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
            } else if (errorMessage.includes('401') || errorMessage.includes('Invalid')) {
                toast.error('Email atau password salah');
            } else {
                toast.error(errorMessage);
            }
            throw error;
        }
    };

    const logout = async (): Promise<void> => {
        try {
            const token = localStorage.getItem('auth_token');
            
            if (token) {
                // Try to logout from server
                try {
                    await fetch(`${API_BASE_URL}/api/auth/logout`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    });
                } catch (error) {
                    // If server logout fails, still proceed with local logout
                    console.warn('Server logout failed:', error);
                }
            }

            // Clear local storage and state
            localStorage.removeItem('auth_token');
            setUser(null);
            toast.success('Logout berhasil!');
            router.push('/login');
            router.refresh();
            
        } catch (error: unknown) {
            // Even if logout fails, clear local state
            localStorage.removeItem('auth_token');
            setUser(null);
            toast.error(error instanceof Error ? error.message : 'Logout gagal');
            router.push('/login');
        }
    };

    const refreshUser = async (): Promise<void> => {
        await checkAuth();
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            isLoading, 
            login, 
            logout, 
            checkAuth,
            refreshUser 
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}