// app/dashboard/reports/page.tsx

"use client";

import { useState, useMemo } from 'react';
import { FraudAlert } from '@/app/lib/types';
import { Calendar, Filter, Search } from 'lucide-react';

// Data palsu (mock) untuk riwayat laporan
const mockReportData: FraudAlert[] = [
  // ... (Data lainnya bisa ditambahkan di sini)
  { id: '10', type: 'Waktu Parkir Tidak Wajar', location: 'Pintu Masuk Utara', vehiclePlate: 'DB 1122 CD', timestamp: new Date('2025-09-22T10:30:00'), riskLevel: 'Tinggi' },
  { id: '9', type: 'Ganti Plat Nomor', location: 'Lantai P1 Blok A', vehiclePlate: 'DB 3344 EF', timestamp: new Date('2025-09-22T09:15:00'), riskLevel: 'Sedang' },
  { id: '8', type: 'Akses Manual Darurat', location: 'Pintu Keluar Selatan', vehiclePlate: 'DB 5566 GH', timestamp: new Date('2025-09-21T18:05:00'), riskLevel: 'Rendah' },
  { id: '7', type: 'Waktu Parkir Tidak Wajar', location: 'Pintu Masuk Utara', vehiclePlate: 'DB 7788 IJ', timestamp: new Date('2025-09-21T15:20:00'), riskLevel: 'Tinggi' },
  { id: '6', type: 'Waktu Parkir Tidak Wajar', location: 'Lantai P3 Blok B', vehiclePlate: 'DB 9900 KL', timestamp: new Date('2025-09-20T11:45:00'), riskLevel: 'Sedang' },
];

const riskBadgeColors = {
  Tinggi: 'bg-red-100 text-red-800',
  Sedang: 'bg-yellow-100 text-yellow-800',
  Rendah: 'bg-blue-100 text-blue-800',
};

export default function ReportsPage() {
  const [alerts] = useState<FraudAlert[]>(mockReportData);
  const [filterSeverity, setFilterSeverity] = useState('Semua');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  // Logika untuk memfilter data berdasarkan state filter
  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const alertDate = new Date(alert.timestamp);
      const startDate = filterStartDate ? new Date(filterStartDate) : null;
      const endDate = filterEndDate ? new Date(filterEndDate) : null;

      if (startDate) startDate.setHours(0, 0, 0, 0);
      if (endDate) endDate.setHours(23, 59, 59, 999);

      const isSeverityMatch = filterSeverity === 'Semua' || alert.riskLevel === filterSeverity;
      const isDateMatch = (!startDate || alertDate >= startDate) && (!endDate || alertDate <= endDate);
      
      return isSeverityMatch && isDateMatch;
    });
  }, [alerts, filterSeverity, filterStartDate, filterEndDate]);

  return (
    <div className="w-full space-y-6">
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-800">Laporan Fraud</h1>
        <p className="mt-1 text-gray-600">Lihat riwayat dan filter data transaksi mencurigakan.</p>
      </div>

      {/* Area Filter */}
      <div className="p-4 bg-white rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Tanggal Mulai</label>
            <input type="date" id="startDate" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"/>
          </div>
          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">Tanggal Selesai</label>
            <input type="date" id="endDate" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"/>
          </div>
          <div>
            <label htmlFor="severity" className="block text-sm font-medium text-gray-700">Tingkat Risiko</label>
            <select id="severity" value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option>Semua</option>
              <option>Tinggi</option>
              <option>Sedang</option>
              <option>Rendah</option>
            </select>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center justify-center">
            <Search size={18} className="mr-2"/> Terapkan Filter
          </button>
        </div>
      </div>

      {/* Tabel Laporan */}
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jenis Pelanggaran</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plat Nomor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lokasi</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risiko</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAlerts.map(alert => (
              <tr key={alert.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{alert.timestamp.toLocaleDateString('id-ID')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{alert.timestamp.toLocaleTimeString('id-ID')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{alert.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{alert.vehiclePlate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alert.location}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${riskBadgeColors[alert.riskLevel]}`}>
                    {alert.riskLevel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}