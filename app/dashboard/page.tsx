// app/dashboard/page.tsx
"use client";

import { useAuth } from '@/app/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Server,
  RefreshCw,
  LogOut,
  Terminal,
  Database,
  TrendingUp,
  Shield,
  Car,
  Clock
} from 'lucide-react';
import { useFetch, usePolling } from '@/app/lib/hooks/useApi';
import LoadingSpinner, { CardSkeleton } from '@/app/components/LoadingSpinner';
import { ErrorBoundary, ApiError, NetworkError } from '@/app/components/ErrorBoundary';

// Dashboard Statistics Interface
interface DashboardStats {
  totalAlerts: number;
  activeAlerts: number;
  resolvedAlerts: number;
  highRiskAlerts: number;
  todayAlerts: number;
  weeklyTrend: number;
}

// Recent Alert Interface
interface RecentAlert {
  id: string;
  type: string;
  location: string;
  vehiclePlate: string;
  timestamp: string;
  riskLevel: 'Tinggi' | 'Sedang' | 'Rendah';
  status: 'active' | 'resolved' | 'investigating';
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const [verifyResponse, setVerifyResponse] = useState<any>(null);

  // Fetch dashboard statistics
  const { 
    data: stats, 
    loading: statsLoading, 
    error: statsError, 
    refetch: refetchStats 
  } = useFetch<DashboardStats>('/dashboard/stats');

  // Fetch recent alerts with polling
  const { 
    data: recentAlerts, 
    loading: alertsLoading, 
    error: alertsError 
  } = usePolling<RecentAlert[]>('/alerts/recent', 30000); // Poll every 30 seconds

  // Fetch system health
  const { 
    data: systemHealth, 
    loading: healthLoading, 
    error: healthError,
    refetch: refetchHealth 
  } = useFetch<{ status: string; uptime: number; services: any[] }>('/system/health');

  useEffect(() => {
    const fetchVerifyResponse = async () => {
      try {
        const res = await fetch('/api/auth/verify');
        const data = await res.json();
        setVerifyResponse(data);
      } catch (error) {
        console.error('Error fetching verify response:', error);
      }
    };

    fetchVerifyResponse();
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-lg-em">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-md-em">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg-em">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-lg-em">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg p-xl-em">
          <h1 className="text-fluid-2xl font-bold mb-sm-em">
            Selamat Datang, {user?.name || 'User'}!
          </h1>
          <p className="text-primary-100 text-fluid-base">
            Dashboard Fraud Alert System - Monitoring keamanan parkir real-time
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-md-em">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : statsError ? (
            <div className="col-span-full">
              <ApiError error={statsError} onRetry={refetchStats} />
            </div>
          ) : (
            <>
              <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-lg-em">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm-rem text-gray-600 mb-xs-em">Total Alert</p>
                      <p className="text-2xl-rem font-bold text-gray-900">
                        {stats?.totalAlerts || 0}
                      </p>
                    </div>
                    <div className="bg-blue-100 p-md-em rounded-full">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-md-em text-xs-rem">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-xs-em" />
                    <span className="text-green-600">+{stats?.weeklyTrend || 0}%</span>
                    <span className="text-gray-500 ml-xs-em">dari minggu lalu</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-lg-em">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm-rem text-gray-600 mb-xs-em">Alert Aktif</p>
                      <p className="text-2xl-rem font-bold text-error-600">
                        {stats?.activeAlerts || 0}
                      </p>
                    </div>
                    <div className="bg-error-100 p-md-em rounded-full">
                      <AlertCircle className="w-6 h-6 text-error-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-md-em text-xs-rem">
                    <Clock className="w-4 h-4 text-warning-500 mr-xs-em" />
                    <span className="text-gray-600">Perlu tindakan segera</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-lg-em">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm-rem text-gray-600 mb-xs-em">Risiko Tinggi</p>
                      <p className="text-2xl-rem font-bold text-warning-600">
                        {stats?.highRiskAlerts || 0}
                      </p>
                    </div>
                    <div className="bg-warning-100 p-md-em rounded-full">
                      <XCircle className="w-6 h-6 text-warning-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-md-em text-xs-rem">
                    <span className="text-gray-600">Monitoring ketat diperlukan</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-lg-em">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm-rem text-gray-600 mb-xs-em">Hari Ini</p>
                      <p className="text-2xl-rem font-bold text-success-600">
                        {stats?.todayAlerts || 0}
                      </p>
                    </div>
                    <div className="bg-success-100 p-md-em rounded-full">
                      <Car className="w-6 h-6 text-success-600" />
                    </div>
                  </div>
                  <div className="flex items-center mt-md-em text-xs-rem">
                    <CheckCircle2 className="w-4 h-4 text-success-500 mr-xs-em" />
                    <span className="text-gray-600">Alert baru terdeteksi</span>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Recent Alerts and System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg-em">
          {/* Recent Alerts */}
          <Card className="bg-white shadow-sm">
            <CardHeader className="border-b border-gray-200 p-lg-em">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg-rem font-semibold text-gray-900 flex items-center gap-sm-em">
                  <AlertCircle className="w-5 h-5 text-primary-600" />
                  Alert Terbaru
                </CardTitle>
                <Badge variant="secondary" className="text-xs-rem">
                  Real-time
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-lg-em">
              {alertsLoading ? (
                <div className="space-y-md-em">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-md-em p-md-em border border-gray-200 rounded">
                      <LoadingSpinner size="sm" />
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded mb-xs-em animate-pulse" />
                        <div className="h-3 bg-gray-200 rounded w-2/3 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : alertsError ? (
                <NetworkError onRetry={() => window.location.reload()} />
              ) : recentAlerts && recentAlerts.length > 0 ? (
                <div className="space-y-md-em max-h-80 overflow-y-auto">
                  {recentAlerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="flex items-center gap-md-em p-md-em border border-gray-200 rounded hover:bg-gray-50 transition-colors">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                        alert.riskLevel === 'Tinggi' ? 'bg-error-500' :
                        alert.riskLevel === 'Sedang' ? 'bg-warning-500' : 'bg-success-500'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm-rem font-medium text-gray-900 truncate">
                          {alert.type}
                        </p>
                        <p className="text-xs-rem text-gray-600">
                          {alert.location} • {alert.vehiclePlate}
                        </p>
                        <p className="text-xs-rem text-gray-500">
                          {new Date(alert.timestamp).toLocaleString('id-ID')}
                        </p>
                      </div>
                      <Badge 
                        variant={alert.status === 'active' ? 'destructive' : 'secondary'}
                        className="text-xs-rem"
                      >
                        {alert.status === 'active' ? 'Aktif' : 
                         alert.status === 'resolved' ? 'Selesai' : 'Investigasi'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-xl-em text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-md-em text-gray-300" />
                  <p className="text-sm-rem">Tidak ada alert terbaru</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* System Status */}
          <Card className="bg-white shadow-sm">
            <CardHeader className="border-b border-gray-200 p-lg-em">
              <CardTitle className="text-lg-rem font-semibold text-gray-900 flex items-center gap-sm-em">
                <Server className="w-5 h-5 text-primary-600" />
                Status Sistem
              </CardTitle>
            </CardHeader>
            <CardContent className="p-lg-em">
              {healthLoading ? (
                <div className="space-y-md-em">
                  <LoadingSpinner text="Memeriksa status sistem..." />
                </div>
              ) : healthError ? (
                <ApiError error={healthError} onRetry={refetchHealth} />
              ) : (
                <div className="space-y-md-em">
                  <div className="flex items-center justify-between p-md-em bg-success-50 border border-success-200 rounded">
                    <div className="flex items-center gap-sm-em">
                      <CheckCircle2 className="w-5 h-5 text-success-600" />
                      <span className="text-sm-rem font-medium text-success-800">
                        Sistem Operasional
                      </span>
                    </div>
                    <Badge variant="secondary" className="bg-success-100 text-success-800">
                      Online
                    </Badge>
                  </div>

                  {systemHealth?.services && (
                    <div className="space-y-sm-em">
                      <h4 className="text-sm-rem font-medium text-gray-900">Services Status:</h4>
                      {systemHealth.services.map((service: any, index: number) => (
                        <div key={index} className="flex items-center justify-between py-xs-em">
                          <span className="text-sm-rem text-gray-600">{service.name}</span>
                          <div className="flex items-center gap-xs-em">
                            {service.status === 'healthy' ? (
                              <CheckCircle2 className="w-4 h-4 text-success-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-error-500" />
                            )}
                            <span className={`text-xs-rem ${
                              service.status === 'healthy' ? 'text-success-600' : 'text-error-600'
                            }`}>
                              {service.status === 'healthy' ? 'Healthy' : 'Error'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-md-em border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs-rem text-gray-500">
                      <span>Uptime: {systemHealth?.uptime ? `${Math.floor(systemHealth.uptime / 3600)}h` : 'N/A'}</span>
                      <span>Last Check: {new Date().toLocaleTimeString('id-ID')}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Development/Testing Section - Only show in development */}
        {process.env.NODE_ENV === 'development' && (
          <Card className="bg-gray-50 border-2 border-dashed border-gray-300">
            <CardHeader className="p-lg-em">
              <CardTitle className="text-lg-rem font-semibold text-gray-700 flex items-center gap-sm-em">
                <Terminal className="w-5 h-5" />
                Development Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="p-lg-em">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-md-em">
                <Button
                  onClick={async () => {
                    const res = await fetch('/api/auth/verify');
                    const data = await res.json();
                    alert('Verify Response:\n\n' + JSON.stringify(data, null, 2));
                  }}
                  className="button-responsive bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Database className="w-4 h-4 mr-2 flex-shrink-0" />
                  Test Verify API
                </Button>

                <Button
                  onClick={async () => {
                    try {
                      const res = await fetch('http://localhost:5000/health');
                      const data = await res.json();
                      alert('Backend Health:\n\n' + JSON.stringify(data, null, 2));
                    } catch (error: unknown) {
                      alert('Error: ' + (error instanceof Error ? error.message : 'Unknown error'));
                    }
                  }}
                  className="button-responsive bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Server className="w-4 h-4 mr-2 flex-shrink-0" />
                  Test Backend
                </Button>

                <Button
                  onClick={() => {
                    refetchStats();
                    refetchHealth();
                  }}
                  variant="outline"
                  className="button-responsive"
                >
                  <RefreshCw className="w-4 h-4 mr-2 flex-shrink-0" />
                  Refresh Data
                </Button>

                <Button
                  onClick={() => {
                    if (confirm('Apakah Anda yakin ingin logout?')) {
                      fetch('/api/auth/logout', { method: 'POST' })
                        .then(() => window.location.href = '/login');
                    }
                  }}
                  variant="destructive"
                  className="button-responsive"
                >
                  <LogOut className="w-4 h-4 mr-2 flex-shrink-0" />
                  Logout Test
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ErrorBoundary>
  );
}