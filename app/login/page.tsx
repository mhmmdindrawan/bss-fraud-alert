"use client";

import { useState, type ChangeEvent } from 'react';
import Image from 'next/image';
import { LogIn } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from '@/app/contexts/AuthContext';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        try {
            await login(email, password);
        } catch (err: unknown) {
            console.error('Login error:', err instanceof Error ? err.message : 'Unknown error');
        }
    };

    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-slate-100 dark:bg-gray-950 p-4">
            <Card className="w-full max-w-sm border-0 shadow-xl bg-white dark:bg-gray-900 rounded-2xl">
                <CardHeader className="text-center">
                    <div className="flex items-center justify-center mb-6">
                        <Image
                            src="/logo.svg"
                            alt="Parkways Logo"
                            width={32}
                            height={52}
                            className="mr-4"
                            priority
                        />
                        <p className="text-2xl font-bold text-[#2D336B] dark:text-white">
                            parkways
                        </p>
                    </div>
                    <CardTitle className="text-xl font-semibold">Fraud Alert System</CardTitle>
                    <CardDescription>Silakan masuk ke akun Anda</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="email@gmail.com"
                                required
                                value={email}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                className="rounded-lg"
                                disabled={isLoading}
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                required
                                value={password}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                                className="rounded-lg"
                                disabled={isLoading}
                            />
                        </div>
                    </CardContent>

                    <CardFooter className="flex-col space-y-4">
                        <Button
                            type="submit"
                            className="w-full rounded-lg bg-[#2D336B] hover:bg-[#113F67] text-white"
                            disabled={isLoading}
                        >
                            <LogIn className="w-4 h-4 mr-2" />
                            {isLoading ? 'Memproses...' : 'Masuk'}
                        </Button>

                        <p className="text-xs text-slate-400 text-center pt-2">
                            Fraud Alert V.1.0.0
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </main>
    );
}