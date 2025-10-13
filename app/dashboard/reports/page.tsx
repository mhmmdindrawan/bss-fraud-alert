// app/dashboard/reports/page.tsx
"use client";

import { useState, useMemo } from 'react';
import { FraudAlert } from '@/app/lib/types';
import { Search, FileText, Calendar, Filter as FilterIcon, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';

const mockReportData: FraudAlert[] = [
  { id: '10', type: 'Waktu Parkir Tidak Wajar', location: 'Pintu Masuk Utara', vehiclePlate: 'DB 1122 CD', timestamp: new Date('2025-09-22T10:30:00'), riskLevel: 'Tinggi' },
  { id: '9', type: 'Ganti Plat Nomor', location: 'Lantai P1 Blok A', vehiclePlate: 'DB 3344 EF', timestamp: new Date('2025-09-22T09:15:00'), riskLevel: 'Sedang' },
  { id: '8', type: 'Akses Manual Darurat', location: 'Pintu Keluar Selatan', vehiclePlate: 'DB 5566 GH', timestamp: new Date('2025-09-21T18:05:00'), riskLevel: 'Rendah' },
  { id: '7', type: 'Waktu Parkir Tidak Wajar', location: 'Pintu Masuk Utara', vehiclePlate: 'DB 7788 IJ', timestamp: new Date('2025-09-21T15:20:00'), riskLevel: 'Tinggi' },
  { id: '6', type: 'Waktu Parkir Tidak Wajar', location: 'Lantai P3 Blok B', vehiclePlate: 'DB 9900 KL', timestamp: new Date('2025-09-20T11:45:00'), riskLevel: 'Sedang' },
];

const riskBadgeColors = {
  Tinggi: 'bg-red-100 text-red-800 border-red-300',
  Sedang: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  Rendah: 'bg-blue-100 text-blue-800 border-blue-300',
};

export default function ReportsPage() {
  const [alerts] = useState<FraudAlert[]>(mockReportData);
  const [filterSeverity, setFilterSeverity] = useState('Semua');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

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

  const getRiskBadge = (riskLevel: string) => {
    const colorClass = riskBadgeColors[riskLevel as keyof typeof riskBadgeColors] || riskBadgeColors.Rendah;
    return (
      <Badge className={`${colorClass} border cursor-default hover:shadow-none text-xs font-semibold`}>
        {riskLevel}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-responsive">
      <div className="container-responsive space-y-responsive">
        {/* Header */}
        <Card className="card-responsive bg-white shadow-sm border-gray-200">
          <CardHeader className="p-responsive">
            <div className="flex items-start gap-responsive">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 flex-shrink-0 mt-1" />
              <div className="flex-1 min-w-0">
                <CardTitle className="text-responsive-xl font-bold text-gray-800 mb-1">
                  Laporan Fraud
                </CardTitle>
                <p className="text-responsive-sm text-gray-600">
                  Lihat riwayat dan filter data transaksi mencurigakan
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Stats Cards - Summary */}
        <div className="grid-responsive gap-responsive">
          <Card className="card-responsive bg-white border-gray-200 shadow-sm">
            <CardContent className="p-responsive">
              <div className="text-center">
                <p className="text-responsive-sm text-gray-500 mb-1">Total Laporan</p>
                <p className="text-responsive-2xl font-bold text-gray-900">{filteredAlerts.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-responsive bg-white border-gray-200 shadow-sm">
            <CardContent className="p-responsive">
              <div className="text-center">
                <p className="text-responsive-sm text-gray-500 mb-1">Risiko Tinggi</p>
                <p className="text-responsive-2xl font-bold text-red-600">
                  {filteredAlerts.filter(a => a.riskLevel === 'Tinggi').length}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-responsive bg-white border-gray-200 shadow-sm col-span-1 xs:col-span-2 sm:col-span-1">
            <CardContent className="p-responsive">
              <div className="text-center">
                <p className="text-responsive-sm text-gray-500 mb-1">Risiko Sedang</p>
                <p className="text-responsive-2xl font-bold text-yellow-600">
                  {filteredAlerts.filter(a => a.riskLevel === 'Sedang').length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Section - Improved Mobile Layout */}
        <Card className="card-responsive bg-white shadow-sm border-gray-200">
          <CardContent className="p-responsive">
            <div className="space-y-responsive">
              {/* Date Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-responsive">
                <div className="space-y-responsive">
                  <label htmlFor="startDate" className="block text-responsive-sm font-medium text-gray-700">
                    Tanggal Mulai
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                    <Input
                      type="date"
                      id="startDate"
                      value={filterStartDate}
                      onChange={(e) => setFilterStartDate(e.target.value)}
                      className="pl-10 text-responsive-sm h-10 w-full"
                    />
                  </div>
                </div>

                <div className="space-y-responsive">
                  <label htmlFor="endDate" className="block text-responsive-sm font-medium text-gray-700">
                    Tanggal Selesai
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                    <Input
                      type="date"
                      id="endDate"
                      value={filterEndDate}
                      onChange={(e) => setFilterEndDate(e.target.value)}
                      className="pl-10 text-sm h-10"
                    />
                  </div>
                </div>
              </div>

              {/* Risk Filter and Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-responsive">
                <div className="flex-1 space-y-1.5 sm:space-y-0">
                  <label htmlFor="severity" className="block sm:hidden text-responsive-sm font-medium text-gray-700 mb-1.5">
                    Tingkat Risiko
                  </label>
                  <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                    <SelectTrigger className="w-full text-responsive-sm h-10">
                      <FilterIcon className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Pilih Risiko" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Semua">Semua Risiko</SelectItem>
                      <SelectItem value="Tinggi">Risiko Tinggi</SelectItem>
                      <SelectItem value="Sedang">Risiko Sedang</SelectItem>
                      <SelectItem value="Rendah">Risiko Rendah</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="outline"
                  className="button-responsive text-responsive-sm whitespace-nowrap"
                  onClick={() => {
                    setFilterSeverity('Semua');
                    setFilterStartDate('');
                    setFilterEndDate('');
                  }}
                >
                  Reset Filter
                </Button>

                <Button
                  className="button-responsive bg-blue-600 hover:bg-blue-700 text-responsive-sm whitespace-nowrap"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Desktop Table - Hidden on Mobile */}
        <Card className="hidden lg:block card-responsive bg-white shadow-sm border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-responsive-sm uppercase whitespace-nowrap">Tanggal</TableHead>
                  <TableHead className="font-semibold text-responsive-sm uppercase whitespace-nowrap">Waktu</TableHead>
                  <TableHead className="font-semibold text-responsive-sm uppercase whitespace-nowrap">Jenis Pelanggaran</TableHead>
                  <TableHead className="font-semibold text-responsive-sm uppercase whitespace-nowrap">Plat Nomor</TableHead>
                  <TableHead className="font-semibold text-responsive-sm uppercase whitespace-nowrap">Lokasi</TableHead>
                  <TableHead className="font-semibold text-responsive-sm uppercase whitespace-nowrap">Risiko</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAlerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 text-responsive-sm">Tidak ada data yang sesuai dengan filter</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAlerts.map(alert => (
                    <TableRow key={alert.id} className="hover:bg-gray-50 transition-colors">
                      <TableCell className="whitespace-nowrap text-responsive-sm text-gray-900 font-medium">
                        {alert.timestamp.toLocaleDateString('id-ID')}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-responsive-sm text-gray-700">
                        {alert.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell className="text-responsive-sm text-gray-900">
                        <div className="max-w-xs truncate" title={alert.type}>
                          {alert.type}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-responsive-sm text-gray-700 font-mono font-semibold">
                        {alert.vehiclePlate}
                      </TableCell>
                      <TableCell className="text-responsive-sm text-gray-600">
                        <div className="max-w-xs truncate" title={alert.location}>
                          {alert.location}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {getRiskBadge(alert.riskLevel)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* Mobile Cards - Show on Small Screens */}
        <div className="space-y-3 lg:hidden">
          {filteredAlerts.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 text-sm">Tidak ada data yang sesuai dengan filter</p>
              </CardContent>
            </Card>
          ) : (
            filteredAlerts.map(alert => (
              <Card key={alert.id} className="bg-white shadow-sm border-gray-200">
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-3">
                    {/* Header with Date and Time */}
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {alert.timestamp.toLocaleDateString('id-ID')}
                        </p>
                        <p className="text-xs text-gray-500">
                          {alert.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      {getRiskBadge(alert.riskLevel)}
                    </div>

                    {/* Alert Details */}
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Jenis Pelanggaran</p>
                        <p className="text-sm font-medium text-gray-900">{alert.type}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Plat Nomor</p>
                          <p className="text-sm font-mono font-semibold text-gray-900">{alert.vehiclePlate}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Lokasi</p>
                          <p className="text-sm text-gray-900 truncate" title={alert.location}>{alert.location}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Info Card - Mobile Tips */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs sm:text-sm text-blue-800">
              <span className="font-semibold">💡 Tips:</span> Gunakan filter tanggal dan tingkat risiko untuk mempersempit pencarian laporan.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}