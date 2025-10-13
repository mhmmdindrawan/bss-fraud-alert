// app/dashboard/users/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/app/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import {
    Users,
    Plus,
    Search,
    MoreVertical,
    Edit,
    Trash2,
    UserCheck,
    UserX,
    Filter,
    RefreshCw,
    ShieldAlert,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Alert,
    AlertDescription,
} from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'react-hot-toast';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginationInfo {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function UserManagementPage() {
    const { user } = useAuth();
    const router = useRouter();

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [pagination, setPagination] = useState<PaginationInfo>({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const [formData, setFormData] = useState({
        email: '',
        name: '',
        password: '',
        role: 'admin',
        is_active: true
    });

    const [expandedUser, setExpandedUser] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }
    }, [user]);
    
    // Definisikan fetchUsers terlebih dahulu sebelum digunakan
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
                ...(searchTerm && { search: searchTerm }),
                ...(roleFilter && { role: roleFilter })
            });

            const response = await fetch(`/api/users/list?${params}`, {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                console.error('Response is not JSON:', await response.text());
                throw new Error('Server mengembalikan response yang tidak valid');
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Gagal mengambil data user');
            }

            const data = await response.json();

            if (data.success && data.data) {
                setUsers(data.data);
                setPagination({
                    ...pagination,
                    total: data.pagination.total,
                    totalPages: data.pagination.totalPages,
                    page: data.pagination.page
                });
            } else {
                throw new Error('Format data tidak sesuai');
            }
        } catch (error: unknown) {
            console.error('Fetch users error:', error);
            toast.error(error instanceof Error ? error.message : 'Gagal memuat data user');
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user) {
            return;
        }

        if (user.role !== 'superadmin') {
            toast.error('Anda tidak memiliki akses ke halaman ini');
            router.push('/dashboard');
            return;
        }

        fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pagination.page, pagination.limit, searchTerm, roleFilter, user, router]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/users/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            toast.success('User berhasil dibuat');
            setShowCreateDialog(false);
            resetForm();
            fetchUsers();
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'Gagal membuat user');
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        try {
            const response = await fetch(`/api/users/update`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ id: selectedUser.id, ...formData }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            toast.success('User berhasil diupdate');
            setShowEditDialog(false);
            resetForm();
            fetchUsers();
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'Gagal mengupdate user');
        }
    };

    const handleDelete = async () => {
        if (!selectedUser) return;

        try {
            const response = await fetch(`/api/users/delete?id=${selectedUser.id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            toast.success('User berhasil dihapus');
            setShowDeleteDialog(false);
            setSelectedUser(null);
            fetchUsers();
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'Gagal menghapus user');
        }
    };

    const handleToggleStatus = async (userId: string) => {
        try {
            const response = await fetch(`/api/users/toggle-status?id=${userId}`, {
                method: 'PATCH',
                credentials: 'include',
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message);

            toast.success(data.message);
            fetchUsers();
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'Gagal mengubah status');
        }
    };

    const openEditDialog = (user: User) => {
        setSelectedUser(user);
        setFormData({
            email: user.email,
            name: user.name,
            password: '',
            role: user.role,
            is_active: user.is_active
        });
        setShowEditDialog(true);
    };

    const openDeleteDialog = (user: User) => {
        setSelectedUser(user);
        setShowDeleteDialog(true);
    };

    const resetForm = () => {
        setFormData({
            email: '',
            name: '',
            password: '',
            role: 'admin',
            is_active: true
        });
        setSelectedUser(null);
    };

    const toggleUserExpansion = (userId: string) => {
        setExpandedUser(expandedUser === userId ? null : userId);
    };

    const getRoleBadge = (role: string) => {
        const variants: Record<string, { color: string; label: string }> = {
            superadmin: {
                color: 'bg-[#2D336B] text-white border-[#113F67] hover:bg-[#2D336B]',
                label: 'Superadmin'
            },
            admin: {
                color: 'bg-indigo-100 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
                label: 'Admin'
            },
            operasional: {
                color: 'bg-cyan-100 text-cyan-700 border-cyan-200 hover:bg-cyan-100',
                label: 'Operasional'
            }
        };
        const variant = variants[role] || variants.operasional;
        return <Badge className={`${variant.color} border cursor-default hover:shadow-none rounded-full text-xs`}>{variant.label}</Badge>;
    };

    const getStatusBadge = (isActive: boolean) => {
        const baseClasses = "border cursor-default transition-colors duration-150 ease-in-out rounded-full text-xs";

        return isActive ? (
            <Badge className={`bg-green-100 text-green-700 border-green-300 hover:bg-green-100 ${baseClasses}`}>
                <UserCheck className="w-3 h-3 mr-1" />
                Aktif
            </Badge>
        ) : (
            <Badge className={`bg-red-100 text-red-700 border-red-300 hover:bg-red-100 ${baseClasses}`}>
                <UserX className="w-3 h-3 mr-1" />
                Nonaktif
            </Badge>
        );
    };

    if (!user || user.role !== 'superadmin') {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
                <div className="text-center p-6 sm:p-8 bg-white rounded-lg shadow-lg border border-gray-200 w-full max-w-md">
                    <ShieldAlert className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-red-500 mb-4" />
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
                    <p className="text-sm sm:text-base text-gray-600 mb-6">
                        Anda tidak memiliki akses ke halaman ini. Halaman ini hanya dapat diakses oleh Super Admin.
                    </p>
                    <Button
                        onClick={() => router.push('/dashboard')}
                        className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                    >
                        Kembali ke Dashboard
                    </Button>
                </div>
            </div>
        );
    }

    function setShowAddUserDialog(arg0: boolean): void {
        throw new Error('Function not implemented.');
    }

    return (
        <div className="container-responsive py-responsive">
            <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
                {/* Header - Improved Mobile */}
                <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1 sm:space-y-2">
                        <h1 className="text-responsive-xl font-bold text-gray-900 flex items-center gap-2">
                            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-900 flex-shrink-0" />
                            <span className="truncate">Manajemen User</span>
                        </h1>
                        <p className="text-responsive-sm text-gray-500">
                            Kelola pengguna, peran, dan izin akses dalam sistem Fraud Alert
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowAddUserDialog(true)}
                        className="button-responsive bg-[#2D336B] hover:bg-[#113F67] w-full sm:w-auto whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4 mr-2 flex-shrink-0" />
                        Tambah User
                    </Button>
                </div>

                {/* Stats Cards - Improved Grid */}
                <div className="grid-responsive gap-responsive">
                    <Card className="card-responsive bg-white border-gray-200 shadow-sm">
                        <CardContent className="p-responsive">
                            <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className="text-responsive-sm text-gray-500 truncate">Total User</p>
                                    <p className="text-responsive-lg font-bold text-gray-900">{pagination.total}</p>
                                </div>
                                <Users className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500 opacity-20 flex-shrink-0" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="card-responsive bg-white border-gray-200 shadow-sm">
                        <CardContent className="p-responsive">
                            <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className="text-responsive-sm text-gray-500 truncate">User Aktif</p>
                                    <p className="text-responsive-lg font-bold text-green-600">
                                        {users.filter(u => u.is_active).length}
                                    </p>
                                </div>
                                <UserCheck className="w-8 h-8 sm:w-10 sm:h-10 text-green-500 opacity-20 flex-shrink-0" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="card-responsive bg-white border-gray-200 shadow-sm">
                        <CardContent className="p-responsive">
                            <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className="text-responsive-sm text-gray-500 truncate">Nonaktif</p>
                                    <p className="text-responsive-lg font-bold text-red-600">
                                        {users.filter(u => !u.is_active).length}
                                    </p>
                                </div>
                                <UserX className="w-8 h-8 sm:w-10 sm:h-10 text-red-500 opacity-20 flex-shrink-0" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="card-responsive bg-white border-gray-200 shadow-sm">
                        <CardContent className="p-responsive">
                            <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className="text-responsive-sm text-gray-500 truncate">Halaman</p>
                                    <p className="text-responsive-lg font-bold text-gray-900">
                                        {pagination.page}/{pagination.totalPages || 1}
                                    </p>
                                </div>
                                <Filter className="w-8 h-8 sm:w-10 sm:h-10 text-gray-500 opacity-20 flex-shrink-0" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters - Improved Mobile Layout */}
                <Card className="card-responsive bg-white border-gray-200 shadow-sm">
                    <CardContent className="p-responsive">
                        <div className="flex flex-col gap-responsive">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                                <Input
                                    placeholder="Cari email atau nama..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9 text-responsive-sm button-responsive"
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-responsive">
                                <Select value={roleFilter || "all"} onValueChange={(value) => setRoleFilter(value === "all" ? "" : value)}>
                                    <SelectTrigger className="w-full sm:w-48 text-responsive-sm button-responsive">
                                        <SelectValue placeholder="Semua Role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Role</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                        <SelectItem value="operasional">Operasional</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    variant="outline"
                                    onClick={fetchUsers}
                                    className="button-responsive w-full sm:w-auto"
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Desktop Table - Responsive */}
                <div className="w-full overflow-hidden bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50">
                                    <TableHead className="font-semibold text-responsive-sm whitespace-nowrap w-[180px] sm:w-[200px] md:w-[250px]">Nama</TableHead>
                                    <TableHead className="font-semibold text-responsive-sm whitespace-nowrap w-[180px] sm:w-[200px] md:w-[250px]">Email</TableHead>
                                    <TableHead className="font-semibold text-responsive-sm whitespace-nowrap">Role</TableHead>
                                    <TableHead className="font-semibold text-responsive-sm whitespace-nowrap">Status</TableHead>
                                    <TableHead className="font-semibold text-responsive-sm whitespace-nowrap">Dibuat</TableHead>
                                    <TableHead className="text-right font-semibold text-responsive-sm whitespace-nowrap">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-6 sm:py-8">
                                            <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 animate-spin mx-auto text-gray-400" />
                                            <p className="text-gray-500 mt-2 text-responsive-sm">Memuat data...</p>
                                        </TableCell>
                                    </TableRow>
                                ) : users.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-6 sm:py-8">
                                            <Users className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-gray-300" />
                                            <p className="text-gray-500 mt-2 text-responsive-sm">Tidak ada data user</p>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    users.map((userData) => (
                                        <TableRow key={userData.id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <TableCell className="font-medium text-gray-900 text-responsive-sm">{userData.name}</TableCell>
                                            <TableCell className="text-gray-600 text-responsive-sm">{userData.email}</TableCell>
                                            <TableCell>{getRoleBadge(userData.role)}</TableCell>
                                            <TableCell>{getStatusBadge(userData.is_active)}</TableCell>
                                            <TableCell className="text-gray-600 whitespace-nowrap text-responsive-sm">
                                                {new Date(userData.created_at).toLocaleDateString('id-ID')}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-blue-700 hover:bg-blue-50">
                                                            <MoreVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuLabel className="text-xs font-semibold text-gray-400 uppercase">
                                                            Aksi
                                                        </DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openEditDialog(userData)} className="flex items-center text-responsive-sm">
                                                            <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                                                            Edit User
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleToggleStatus(userData.id)} className="flex items-center text-responsive-sm">
                                                            {userData.is_active ? (
                                                                <>
                                                                    <UserX className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                                                                    Nonaktifkan
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                                                                    Aktifkan
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openDeleteDialog(userData)} className="flex items-center text-red-600 text-responsive-sm">
                                                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                                                            Hapus User
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {/* Mobile Cards - Improved Design */}
                <div className="space-y-2 sm:space-y-3 lg:hidden">
                    {loading ? (
                        <Card className="card-responsive text-center py-8">
                            <CardContent>
                                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                                <p className="text-gray-500 mt-2 text-responsive-sm">Memuat data...</p>
                            </CardContent>
                        </Card>
                    ) : users.length === 0 ? (
                        <Card className="card-responsive text-center py-8">
                            <CardContent>
                                <Users className="w-12 h-12 mx-auto text-gray-300" />
                                <p className="text-gray-500 mt-2 text-responsive-sm">Tidak ada data user</p>
                            </CardContent>
                        </Card>
                    ) : (
                        users.map((userData) => (
                            <Card key={userData.id} className="card-responsive border-gray-200 shadow-sm">
                                <CardContent className="p-responsive">
                                    <div className="flex items-start justify-between gap-responsive cursor-pointer" onClick={() => toggleUserExpansion(userData.id)}>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                <h3 className="font-semibold text-responsive-base text-gray-900 truncate">{userData.name}</h3>
                                                {getRoleBadge(userData.role)}
                                            </div>
                                            <p className="text-responsive-sm text-gray-600 truncate">{userData.email}</p>
                                            <div className="mt-2">
                                                {getStatusBadge(userData.is_active)}
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="sm" className="flex-shrink-0 -mr-2">
                                            {expandedUser === userData.id ? (
                                                <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            ) : (
                                                <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            )}
                                        </Button>
                                    </div>

                                    {expandedUser === userData.id && (
                                        <div className="mt-3 sm:mt-4 space-y-2 sm:space-y-3 border-t pt-3 sm:pt-4">
                                            <div className="flex justify-between items-center text-responsive-sm">
                                                <span className="font-medium text-gray-500">Dibuat</span>
                                                <span className="text-gray-900">
                                                    {new Date(userData.created_at).toLocaleDateString('id-ID')}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 gap-responsive">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="button-responsive w-full justify-start"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openEditDialog(userData);
                                                    }}
                                                >
                                                    <Edit className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                                                    Edit User
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="button-responsive w-full justify-start"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleToggleStatus(userData.id);
                                                    }}
                                                >
                                                    {userData.is_active ? (
                                                        <>
                                                            <UserX className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                                                            Nonaktifkan
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserCheck className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                                                            Aktifkan
                                                        </>
                                                    )}
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="button-responsive w-full justify-start"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openDeleteDialog(userData);
                                                    }}
                                                >
                                                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                                                    Hapus User
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                {/* Pagination - Improved Mobile */}
                {pagination.totalPages > 1 && (
                    <Card className="card-responsive bg-white border-gray-200">
                        <CardContent className="p-responsive">
                            <div className="flex flex-col sm:flex-row gap-responsive items-center justify-between">
                                <p className="text-responsive-sm text-gray-600 text-center sm:text-left">
                                    Menampilkan {((pagination.page - 1) * pagination.limit) + 1} -{' '}
                                    {Math.min(pagination.page * pagination.limit, pagination.total)} dari{' '}
                                    {pagination.total} user
                                </p>
                                <div className="flex gap-responsive w-full sm:w-auto">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                        disabled={pagination.page === 1}
                                        className="button-responsive flex-1 sm:flex-none"
                                    >
                                        Sebelumnya
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                        disabled={pagination.page === pagination.totalPages}
                                        className="button-responsive flex-1 sm:flex-none"
                                    >
                                        Selanjutnya
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Create Dialog - Improved Mobile */}
                <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                    <DialogContent className="w-[calc(100vw-2rem)] max-w-md mx-auto rounded-lg p-responsive">
                        <DialogHeader className="space-y-responsive">
                            <DialogTitle className="text-responsive-lg">Tambah User Baru</DialogTitle>
                            <DialogDescription className="text-responsive-sm">
                                Input data pengguna baru
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreate} className="space-y-responsive">
                            <div className="space-y-responsive">
                                <Label htmlFor="create-name" className="text-responsive-sm">Nama Lengkap</Label>
                                <Input
                                    id="create-name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="text-responsive-sm h-10"
                                />
                            </div>
                            <div className="space-y-responsive">
                                <Label htmlFor="create-email" className="text-responsive-sm">Email</Label>
                                <Input
                                    id="create-email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="text-responsive-sm h-10"
                                />
                            </div>
                            <div className="space-y-responsive">
                                <Label htmlFor="create-password" className="text-responsive-sm">Password</Label>
                                <Input
                                    id="create-password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                    minLength={6}
                                    className="text-responsive-sm h-10"
                                />
                            </div>
                            <div className="space-y-responsive">
                                <Label htmlFor="create-role" className="text-responsive-sm">Role</Label>
                                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                                    <SelectTrigger className="text-responsive-sm h-10">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin" className="text-responsive-sm">Admin</SelectItem>
                                        <SelectItem value="operasional" className="text-responsive-sm">Operasional</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-responsive sm:space-x-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setShowCreateDialog(false);
                                        resetForm();
                                    }}
                                    className="button-responsive w-full sm:w-auto h-10"
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-[#2D336B] hover:bg-[#113F67] w-full sm:w-auto text-responsive-sm h-10"
                                >
                                    Tambah User
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Edit Dialog - Improved Mobile */}
                <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                    <DialogContent className="w-[calc(100vw-2rem)] max-w-md mx-auto rounded-lg p-responsive">
                        <DialogHeader className="space-y-responsive">
                            <DialogTitle className="text-responsive-lg">Edit User</DialogTitle>
                            <DialogDescription className="text-responsive-sm">
                                Perbarui informasi pengguna
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleUpdate} className="space-y-responsive">
                            <div className="space-y-responsive">
                                <Label htmlFor="edit-name" className="text-responsive-sm">Nama Lengkap</Label>
                                <Input
                                    id="edit-name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="text-responsive-sm h-10"
                                />
                            </div>
                            <div className="space-y-responsive">
                                <Label htmlFor="edit-email" className="text-responsive-sm">Email</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="text-sm h-10"
                                />
                            </div>
                            <div className="space-y-1.5 sm:space-y-2">
                                <Label htmlFor="edit-password" className="text-xs sm:text-sm">Password Baru (Opsional)</Label>
                                <Input
                                    id="edit-password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="Kosongkan jika tidak ingin mengubah"
                                    minLength={6}
                                    className="text-sm h-10"
                                />
                            </div>
                            <div className="space-y-1.5 sm:space-y-2">
                                <Label htmlFor="edit-role" className="text-xs sm:text-sm">Role</Label>
                                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                                    <SelectTrigger className="text-sm h-10">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin" className="text-sm">Admin</SelectItem>
                                        <SelectItem value="operasional" className="text-sm">Operasional</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0 sm:space-x-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setShowEditDialog(false);
                                        resetForm();
                                    }}
                                    className="w-full sm:w-auto text-sm h-10"
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-[#2D336B] hover:bg-[#113F67] w-full sm:w-auto text-sm h-10"
                                >
                                    Update User
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Delete Dialog - Improved Mobile */}
                <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogContent className="w-[calc(100vw-2rem)] max-w-md mx-auto rounded-lg p-4 sm:p-6">
                        <DialogHeader className="space-y-2">
                            <DialogTitle className="text-lg sm:text-xl">Konfirmasi Hapus User</DialogTitle>
                            <DialogDescription className="text-xs sm:text-sm">
                                Apakah Anda yakin ingin menghapus user ini?
                            </DialogDescription>
                        </DialogHeader>
                        {selectedUser && (
                            <Alert className="bg-red-50 border-red-200">
                                <AlertDescription className="text-red-800 text-xs sm:text-sm">
                                    <strong>{selectedUser.name}</strong> ({selectedUser.email}) akan dihapus secara permanen.
                                    Tindakan ini tidak dapat dibatalkan.
                                </AlertDescription>
                            </Alert>
                        )}
                        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0 sm:space-x-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setShowDeleteDialog(false);
                                    setSelectedUser(null);
                                }}
                                className="w-full sm:w-auto text-sm h-10"
                            >
                                Batal
                            </Button>
                            <Button
                                onClick={handleDelete}
                                className="bg-red-600 hover:bg-red-700 w-full sm:w-auto text-sm h-10"
                            >
                                Ya, Hapus User
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}