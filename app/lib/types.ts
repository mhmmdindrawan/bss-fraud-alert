// app/lib/types.ts

export interface FraudAlert {
  id: string;
  type: 'Waktu Parkir Tidak Wajar' | 'Ganti Plat Nomor' | 'Akses Manual Darurat';
  location: string;
  vehiclePlate: string;
  timestamp: Date;
  riskLevel: 'Tinggi' | 'Sedang' | 'Rendah';
}