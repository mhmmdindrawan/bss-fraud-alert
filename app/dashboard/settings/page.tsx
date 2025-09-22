// app/dashboard/settings/page.tsx

"use client";

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Bell, User, Key } from 'lucide-react';

// Komponen Toggle Switch kustom
const ToggleSwitch = ({ label, enabled, setEnabled }: { label: string, enabled: boolean, setEnabled: (enabled: boolean) => void }) => (
  <label className="flex items-center justify-between cursor-pointer">
    <span className="text-gray-700">{label}</span>
    <div className="relative">
      <input type="checkbox" className="sr-only" checked={enabled} onChange={() => setEnabled(!enabled)} />
      <div className={`block w-14 h-8 rounded-full ${enabled ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
      <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${enabled ? 'transform translate-x-full' : ''}`}></div>
    </div>
  </label>
);


export default function SettingsPage() {
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [parkingThreshold, setParkingThreshold] = useState(240); // dalam menit
  const [username, setUsername] = useState('admin');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulasi penyimpanan
    const saveToast = toast.loading('Menyimpan perubahan...');
    setTimeout(() => {
      toast.success('Pengaturan berhasil disimpan!', { id: saveToast });
    }, 1000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan</h1>
        <p className="mt-1 text-gray-600">Kelola notifikasi dan preferensi akun Anda.</p>
      </div>

      <form onSubmit={handleSaveChanges}>
        {/* Pengaturan Notifikasi */}
        <div className="p-6 bg-white rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center"><Bell size={20} className="mr-2"/> Notifikasi</h2>
          <div className="mt-4 space-y-4">
            <ToggleSwitch label="Notifikasi Email" enabled={emailNotifs} setEnabled={setEmailNotifs}/>
            <ToggleSwitch label="Notifikasi Push Browser" enabled={pushNotifs} setEnabled={setPushNotifs}/>
            <div>
              <label htmlFor="threshold" className="block text-sm font-medium text-gray-700">Ambang Batas Waktu Parkir (menit)</label>
              <input type="number" id="threshold" value={parkingThreshold} onChange={(e) => setParkingThreshold(Number(e.target.value))} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"/>
              <p className="mt-1 text-xs text-gray-500">Alert akan terpicu jika kendaraan parkir lebih dari waktu ini.</p>
            </div>
          </div>
        </div>

        {/* Pengaturan Akun */}
        <div className="p-6 mt-6 bg-white rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center"><User size={20} className="mr-2"/> Akun</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
              <input type="text" id="username" value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"/>
            </div>
            <div>
              <label htmlFor="old_password" className="block text-sm font-medium text-gray-700">Password Lama</label>
              <input type="password" id="old_password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"/>
            </div>
            <div>
              <label htmlFor="new_password" className="block text-sm font-medium text-gray-700">Password Baru</label>
              <input type="password" id="new_password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"/>
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}