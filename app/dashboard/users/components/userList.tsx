// app/dashboard/users/components/UserList.tsx
"use client";

import { useState, useEffect, useCallback } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export default function UserList() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    const fetchUsers = useCallback(async (currentPage: number) => {
        setLoading(true);
        try {
            // Panggil API Route Handler Next.js
            const response = await fetch(`/api/users/list?page=${currentPage}&limit=${limit}`, {
                method: 'GET',
                credentials: 'include',
                cache: 'no-store',
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Gagal mengambil data user');
            }

            setUsers(data.data);
            setTotalPages(data.pagination.totalPages);
            setPage(data.pagination.page);
        } catch (error) {
            console.error('Fetch users error:', error);
            toast.error('Gagal memuat daftar user.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Menggunakan fungsi fetchUsers yang sudah didefinisikan
        fetchUsers(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleToggleStatus = async (userId: string, isActive: boolean) => {
        if (!confirm(`Yakin ingin ${isActive ? 'menonaktifkan' : 'mengaktifkan'} user ini?`)) return;

        try {
            const response = await fetch(`/api/users/${userId}/toggle-status`, {
                method: 'PUT',
                credentials: 'include',
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Gagal mengubah status user');
            }

            toast.success(data.message);
            fetchUsers(page); 
        } catch (error: unknown) {
            console.error('Toggle status error:', error);
            toast.error(error instanceof Error ? error.message : 'Gagal mengubah status user.');
        }
    };
    const handleDelete = async (userId: string) => { /* ... */ };
    const handleEdit = (userId: string) => { /* ... */ };

    if (loading && users.length === 0) {
        return (
            <div className="flex justify-center items-center p-10">
                <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
                <p>Memuat data user...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Daftar Pengguna</h2>
                <Button onClick={() => console.log('Open Create User Form')}>
                    <Plus className="w-4 h-4 mr-2" /> Tambah User
                </Button>
            </div>

            <div className="rounded-lg border overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]">ID</TableHead>
                            <TableHead className="whitespace-nowrap">Nama</TableHead>
                            <TableHead className="whitespace-nowrap hidden md:table-cell">Email</TableHead>
                            <TableHead className="whitespace-nowrap hidden sm:table-cell">Role</TableHead>
                            <TableHead className="text-center whitespace-nowrap">Status</TableHead>
                            <TableHead className="text-center whitespace-nowrap">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium truncate max-w-[50px]">{user.id.substring(0, 4)}...</TableCell>
                                <TableCell className="whitespace-nowrap">{user.name}</TableCell>
                                <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                                <TableCell className="hidden sm:table-cell">{user.role}</TableCell>
                                <TableCell className="text-center">
                                    {user.is_active ? (
                                        <span className="inline-flex items-center px-2 py-1 text-xs sm:text-sm font-medium rounded-full bg-green-100 text-green-800">
                                            <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> <span className="hidden xs:inline">Aktif</span>
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2 py-1 text-xs sm:text-sm font-medium rounded-full bg-red-100 text-red-800">
                                            <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> <span className="hidden xs:inline">Nonaktif</span>
                                        </span>
                                    )}
                                </TableCell>
                                <TableCell className="text-center">
                                    <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
                                        <Button size="sm" variant="outline" title="Edit User" onClick={() => handleEdit(user.id)}>
                                            <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={user.is_active ? "destructive" : "secondary"}
                                            title={user.is_active ? "Nonaktifkan" : "Aktifkan"}
                                            onClick={() => handleToggleStatus(user.id, user.is_active)}
                                            disabled={user.role === 'superadmin' && user.id === 'YOUR_OWN_ID'} // Tidak bisa nonaktifkan superadmin sendiri
                                        >
                                            {user.is_active ? <XCircle className="w-3 h-3 sm:w-4 sm:h-4" /> : <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                                        </Button>
                                        <Button size="sm" variant="outline" title="Hapus User" onClick={() => handleDelete(user.id)} disabled={user.id === 'YOUR_OWN_ID'}>
                                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Paginasi sederhana */}
            {totalPages > 1 && (
                <div className="flex justify-end space-x-2">
                    <Button
                        onClick={() => fetchUsers(page - 1)}
                        disabled={page === 1 || loading}
                        variant="outline"
                    >
                        Previous
                    </Button>
                    <Button
                        onClick={() => fetchUsers(page + 1)}
                        disabled={page === totalPages || loading}
                        variant="outline"
                    >
                        Next
                    </Button>
                    <p className="flex items-center text-sm text-gray-600">
                        Page {page} of {totalPages}
                    </p>
                </div>
            )}
            
            {users.length === 0 && !loading && (
                <p className="text-center text-gray-500 py-10">Tidak ada data pengguna yang ditemukan.</p>
            )}
        </div>
    );
}