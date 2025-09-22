// app/dashboard/page.tsx

"use client";

import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { FraudAlert } from "@/app/lib/types";
import AlertCard from "@/app/components/AlertCard";
import { ShieldAlert } from "lucide-react";

// Fungsi untuk membuat data alert palsu (mock)
const generateMockAlert = (): FraudAlert => {
  const types: FraudAlert['type'][] = ['Waktu Parkir Tidak Wajar', 'Ganti Plat Nomor', 'Akses Manual Darurat'];
  const locations = ['Pintu Masuk Utara', 'Pintu Keluar Selatan', 'Lantai P2 Blok C'];
  const risks: FraudAlert['riskLevel'][] = ['Tinggi', 'Sedang', 'Rendah'];
  
  const randomPlate = `DB ${Math.floor(1000 + Math.random() * 9000)} XY`;

  return {
    id: new Date().toISOString() + Math.random(),
    type: types[Math.floor(Math.random() * types.length)],
    location: locations[Math.floor(Math.random() * locations.length)],
    vehiclePlate: randomPlate,
    timestamp: new Date(),
    riskLevel: risks[Math.floor(Math.random() * risks.length)],
  };
};

export default function DashboardPage() {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);

  useEffect(() => {
    // Simulasi data masuk setiap 5 detik
    const interval = setInterval(() => {
      const newAlert = generateMockAlert();
      
      // Tambahkan alert baru ke bagian atas daftar
      setAlerts(prevAlerts => [newAlert, ...prevAlerts]);

      // Tampilkan notifikasi toast real-time
      toast.custom((t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
        >
          <AlertCard alert={newAlert} />
        </div>
      ), {
        position: 'bottom-right'
      });

    }, 5000); // Setiap 5 detik

    // Penting: Hentikan interval saat komponen dilepas untuk menghindari memory leak
    return () => clearInterval(interval);
  }, []); // [] berarti efek ini hanya berjalan sekali saat komponen dimuat

  return (
    <div className="w-full">
      <div className="p-6 mb-6 bg-white rounded-lg shadow-md">
        <h1 className="pb-4 text-2xl font-bold text-gray-800 border-b">
          Real-time Fraud Alerts
        </h1>
      </div>

      {alerts.length > 0 ? (
        <div className="transition-all duration-500">
          {alerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      ) : (
        <div className="p-10 text-center border-2 border-dashed rounded-md">
          <p className="text-gray-500">Menunggu data transaksi real-time...</p>
        </div>
      )}
    </div>
  );
}