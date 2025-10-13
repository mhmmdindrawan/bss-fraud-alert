/**
 * HALAMAN TEST - TIDAK DIGUNAKAN UNTUK PRODUKSI
 * 
 * File ini hanya digunakan untuk keperluan testing autentikasi
 * dan tidak seharusnya diakses oleh pengguna dalam lingkungan produksi.
 * 
 * Pertimbangkan untuk menghapus file ini sebelum deployment ke produksi.
 */

"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface VerifyResponse {
    status?: number;
    ok?: boolean;
    data?: unknown;
    error?: boolean;
    message?: string;
}

export default function TestAuthPage() {
    const [verifyResponse, setVerifyResponse] = useState<VerifyResponse | null>(null);
    const [cookies, setCookies] = useState<string>('');

    const testVerify = async () => {
        try {
            const response = await fetch('/api/auth/verify', {
                credentials: 'include',
            });
            const data = await response.json();

            setVerifyResponse({
                status: response.status,
                ok: response.ok,
                data: data,
            });
        } catch (error: unknown) {
            setVerifyResponse({
                error: true,
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    };

    const getCookies = () => {
        setCookies(document.cookie);
    };

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Test Auth Page</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Test Verify API</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={testVerify} className="mb-4">
                            Test Verify
                        </Button>
                        
                        {verifyResponse && (
                            <div className="mt-4">
                                <h3 className="font-semibold">Response:</h3>
                                <pre className="bg-gray-100 p-2 rounded mt-2 overflow-auto max-h-60 text-xs">
                                    {JSON.stringify(verifyResponse, null, 2)}
                                </pre>
                            </div>
                        )}
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Cookies</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={getCookies} className="mb-4">
                            Get Cookies
                        </Button>
                        
                        <div className="mt-4">
                            <h3 className="font-semibold">Current Cookies:</h3>
                            <pre className="bg-gray-100 p-2 rounded mt-2 overflow-auto max-h-60 text-xs">
                                {cookies || 'No cookies found'}
                            </pre>
                            <p className="text-xs text-gray-500 mt-2">
                                Note: HttpOnly cookies (auth_token) tidak terlihat disini karena hanya bisa diakses oleh server untuk keamanan.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="mt-8">
                <h2 className="text-xl font-semibold mb-4">Manual API Tests</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Login Test</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Button 
                                onClick={async () => {
                                    try {
                                        const response = await fetch('/api/auth/login', {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type': 'application/json',
                                            },
                                            body: JSON.stringify({
                                                email: 'superadmin@gmail.com',
                                                password: 'password123',
                                            }),
                                        });
                                        
                                        const data = await response.json();
                                        alert('Login response:\n\n' + JSON.stringify(data, null, 2));
                                    } catch (error: unknown) {
                                        alert('Error: ' + (error instanceof Error ? error.message : 'Unknown error'));
                                    }
                                }}
                                className="w-full"
                            >
                                Test Login API
                            </Button>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle>Backend Connection Test</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Button 
                                onClick={async () => {
                                    try {
                                        const response = await fetch('http://localhost:5000/health');
                                        const data = await response.json();
                                        alert('Backend health:\n\n' + JSON.stringify(data, null, 2));
                                    } catch (error: unknown) {
                                        alert('Error connecting to backend: ' + (error instanceof Error ? error.message : 'Unknown error'));
                                    }
                                }}
                                className="w-full"
                            >
                                Test Backend Connection
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}