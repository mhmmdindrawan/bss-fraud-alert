// app/components/AlertCard

import { FraudAlert } from "@/app/lib/types";
import { Clock, Car, ShieldAlert, MapPin } from "lucide-react";

// Tentukan warna berdasarkan level risiko
const riskColors = {
  Tinggi: 'border-red-500 bg-red-50',
  Sedang: 'border-yellow-500 bg-yellow-50',
  Rendah: 'border-blue-500 bg-blue-50',
};

export default function AlertCard({ alert }: { alert: FraudAlert }) {
  const colorClass = riskColors[alert.riskLevel];

  return (
    <div className={`p-4 mb-4 border-l-4 rounded-r-lg shadow-sm flex items-start ${colorClass}`}>
      <div className="flex-shrink-0 mr-4">
        <ShieldAlert className={`w-8 h-8 ${colorClass.replace('bg-', 'text-').replace('-50', '-500')}`} />
      </div>
      <div className="flex-grow">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-gray-800">{alert.type}</p>
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colorClass}`}>
            Risiko {alert.riskLevel}
          </span>
        </div>
        <div className="mt-2 text-sm text-gray-600 space-y-1">
          <p className="flex items-center"><Car size={14} className="mr-2" /> {alert.vehiclePlate}</p>
          <p className="flex items-center"><MapPin size={14} className="mr-2" /> {alert.location}</p>
          <p className="flex items-center"><Clock size={14} className="mr-2" /> {alert.timestamp.toLocaleTimeString('id-ID')}</p>
        </div>
      </div>
    </div>
  );
}