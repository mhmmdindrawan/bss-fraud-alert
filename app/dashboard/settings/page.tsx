// app/dashboard/settings/page.tsx
"use client";

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Bell, User, Key, Settings as SettingsIcon, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';

export default function SettingsPage() {
    const [emailNotifs, setEmailNotifs] = useState(true);
    const [pushNotifs, setPushNotifs] = useState(false);
    const [parkingThreshold, setParkingThreshold] = useState(240);
    const [username, setUsername] = useState('admin');
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const handleSaveChanges = (e: React.FormEvent) => {
        e.preventDefault();
        const saveToast = toast.loading('Menyimpan perubahan...');
        setTimeout(() => {
            toast.success('Pengaturan berhasil disimpan!', { id: saveToast });
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-2 sm:p-3 md:p-4">
            <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
                {/* Header */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <SettingsIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0" />
                        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">Pengaturan</h1>
                    </div>
                    <p className="text-xs sm:text-sm md:text-base text-gray-600 pl-7 sm:pl-9">
                        Kelola notifikasi dan preferensi akun Anda
                    </p>
                </div>

                <form onSubmit={handleSaveChanges} className="space-y-4 sm:space-y-5 md:space-y-6">
                    {/* Notification Settings Card */}
                    <Card className="bg-white shadow-sm border-gray-200">
                        <CardHeader className="p-4 sm:p-5 md:p-6 pb-3 sm:pb-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <CardTitle className="text-base sm:text-lg md:text-xl">Notifikasi</CardTitle>
                                    <CardDescription className="text-xs sm:text-sm mt-0.5 sm:mt-1">
                                        Atur preferensi notifikasi sistem
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6 pt-3 sm:pt-4 space-y-4 sm:space-y-5">
                            {/* Email Notification Toggle */}
                            <div className="flex items-center justify-between gap-4 py-2 sm:py-3 border-b border-gray-100">
                                <div className="flex-1 min-w-0">
                                    <Label htmlFor="email-notif" className="text-sm sm:text-base font-medium text-gray-900 cursor-pointer">
                                        Notifikasi Email
                                    </Label>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                                        Terima alert melalui email
                                    </p>
                                </div>
                                <Switch
                                    id="email-notif"
                                    checked={emailNotifs}
                                    onCheckedChange={setEmailNotifs}
                                    className="flex-shrink-0"
                                />
                            </div>

                            {/* Push Notification Toggle */}
                            <div className="flex items-center justify-between gap-4 py-2 sm:py-3 border-b border-gray-100">
                                <div className="flex-1 min-w-0">
                                    <Label htmlFor="push-notif" className="text-sm sm:text-base font-medium text-gray-900 cursor-pointer">
                                        Notifikasi Push Browser
                                    </Label>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                                        Terima notifikasi langsung di browser
                                    </p>
                                </div>
                                <Switch
                                    id="push-notif"
                                    checked={pushNotifs}
                                    onCheckedChange={setPushNotifs}
                                    className="flex-shrink-0"
                                />
                            </div>

                            {/* Parking Threshold Setting */}
                            <div className="py-2 sm:py-3">
                                <Label htmlFor="threshold" className="text-sm sm:text-base font-medium text-gray-900 mb-2 block">
                                    Ambang Batas Waktu Parkir (menit)
                                </Label>
                                <Input
                                    type="number"
                                    id="threshold"
                                    value={parkingThreshold}
                                    onChange={(e) => setParkingThreshold(Number(e.target.value))}
                                    className="max-w-xs text-sm sm:text-base h-10"
                                    min="1"
                                />
                                <p className="text-xs sm:text-sm text-gray-500 mt-1.5 sm:mt-2">
                                    Alert akan terpicu jika kendaraan parkir lebih dari waktu ini
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Account Settings Card */}
                    <Card className="bg-white shadow-sm border-gray-200">
                        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <User className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <CardTitle className="text-base sm:text-lg">Informasi Akun</CardTitle>
                                    <CardDescription className="text-xs sm:text-sm mt-0.5 sm:mt-1">
                                        Kelola informasi profil Anda
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6 pt-3 sm:pt-4 space-y-4">
                            <div className="space-y-1.5 sm:space-y-2">
                                <Label htmlFor="username" className="text-sm sm:text-base font-medium text-gray-900">
                                    Username
                                </Label>
                                <Input
                                    type="text"
                                    id="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="text-sm sm:text-base h-10"
                                    placeholder="Masukkan username"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Password Settings Card */}
                    <Card className="bg-white shadow-sm border-gray-200">
                        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                                <Key className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <CardTitle className="text-base sm:text-lg">Ubah Password</CardTitle>
                                    <CardDescription className="text-xs sm:text-sm mt-0.5 sm:mt-1">
                                        Update password akun Anda
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6 pt-3 sm:pt-4 space-y-4">
                            <div className="space-y-1.5 sm:space-y-2">
                                <Label htmlFor="old_password" className="text-sm sm:text-base font-medium text-gray-900">
                                    Password Lama
                                </Label>
                                <Input
                                    type="password"
                                    id="old_password"
                                    value={oldPassword}
                                    onChange={(e) => setOldPassword(e.target.value)}
                                    className="text-sm sm:text-base h-10"
                                    placeholder="Masukkan password lama"
                                />
                            </div>

                            <div className="space-y-1.5 sm:space-y-2">
                                <Label htmlFor="new_password" className="text-sm sm:text-base font-medium text-gray-900">
                                    Password Baru
                                </Label>
                                <Input
                                    type="password"
                                    id="new_password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="text-sm sm:text-base h-10"
                                    placeholder="Masukkan password baru"
                                />
                                <p className="text-xs sm:text-sm text-gray-500">
                                    Minimal 6 karakter
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Save Button - Sticky on Mobile */}
                    <div className="sticky bottom-0 left-0 right-0 bg-gray-50 pt-2 pb-3 sm:pt-0 sm:pb-0 sm:static -mx-3 px-3 sm:mx-0 sm:px-0 border-t sm:border-t-0 border-gray-200">
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full sm:w-auto order-2 sm:order-1 text-sm h-10 sm:h-11"
                                onClick={() => {
                                    setEmailNotifs(true);
                                    setPushNotifs(false);
                                    setParkingThreshold(240);
                                    setUsername('admin');
                                    setOldPassword('');
                                    setNewPassword('');
                                    toast.success('Pengaturan direset ke default');
                                }}
                            >
                                Reset ke Default
                            </Button>
                            <Button
                                type="submit"
                                className="w-full sm:w-auto order-1 sm:order-2 bg-blue-600 hover:bg-blue-700 text-sm h-10 sm:h-11"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                Simpan Perubahan
                            </Button>
                        </div>
                    </div>
                </form>

                {/* Info Card */}
                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-3 sm:p-4">
                        <p className="text-xs sm:text-sm text-blue-800">
                            <span className="font-semibold">ℹ️ Informasi:</span> Perubahan pengaturan akan berlaku setelah Anda menyimpan. Pastikan untuk mengingat password baru Anda.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}