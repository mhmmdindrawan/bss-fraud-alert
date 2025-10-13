import { ApiClient } from '../api';

// Alert Types
export interface Alert {
  id: string;
  type: string;
  location: string;
  vehiclePlate: string;
  timestamp: string;
  riskLevel: 'Tinggi' | 'Sedang' | 'Rendah';
  status: 'active' | 'resolved' | 'investigating';
  description?: string;
  evidence?: {
    images: string[];
    videos: string[];
  };
  assignedTo?: string;
  resolvedAt?: string;
  notes?: string;
}

export interface AlertFilters {
  status?: Alert['status'];
  riskLevel?: Alert['riskLevel'];
  location?: string;
  dateFrom?: string;
  dateTo?: string;
  assignedTo?: string;
}

export interface AlertStats {
  totalAlerts: number;
  activeAlerts: number;
  resolvedAlerts: number;
  highRiskAlerts: number;
  todayAlerts: number;
  weeklyTrend: number;
}

export interface CreateAlertRequest {
  type: string;
  location: string;
  vehiclePlate: string;
  riskLevel: Alert['riskLevel'];
  description?: string;
  evidence?: {
    images: string[];
    videos: string[];
  };
}

export interface UpdateAlertRequest {
  status?: Alert['status'];
  assignedTo?: string;
  notes?: string;
  riskLevel?: Alert['riskLevel'];
}

class AlertService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  // Get all alerts with pagination and filters
  async getAlerts(
    page: number = 1,
    limit: number = 10,
    filters?: AlertFilters
  ) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    });

    return this.api.get<{
      alerts: Alert[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/alerts?${params}`);
  }

  // Get recent alerts
  async getRecentAlerts(limit: number = 5) {
    return this.api.get<Alert[]>(`/alerts/recent?limit=${limit}`);
  }

  // Get alert by ID
  async getAlert(id: string) {
    return this.api.get<Alert>(`/alerts/${id}`);
  }

  // Create new alert
  async createAlert(data: CreateAlertRequest) {
    return this.api.post<Alert>('/alerts', data);
  }

  // Update alert
  async updateAlert(id: string, data: UpdateAlertRequest) {
    return this.api.patch<Alert>(`/alerts/${id}`, data);
  }

  // Delete alert
  async deleteAlert(id: string) {
    return this.api.delete(`/alerts/${id}`);
  }

  // Get alert statistics
  async getAlertStats() {
    return this.api.get<AlertStats>('/alerts/stats');
  }

  // Assign alert to user
  async assignAlert(id: string, userId: string) {
    return this.api.patch<Alert>(`/alerts/${id}/assign`, { assignedTo: userId });
  }

  // Resolve alert
  async resolveAlert(id: string, notes?: string) {
    return this.api.patch<Alert>(`/alerts/${id}/resolve`, { 
      status: 'resolved',
      notes,
      resolvedAt: new Date().toISOString()
    });
  }

  // Get alerts by location
  async getAlertsByLocation(location: string) {
    return this.api.get<Alert[]>(`/alerts/location/${encodeURIComponent(location)}`);
  }

  // Get alerts by risk level
  async getAlertsByRiskLevel(riskLevel: Alert['riskLevel']) {
    return this.api.get<Alert[]>(`/alerts/risk/${riskLevel}`);
  }

  // Upload evidence for alert
  async uploadEvidence(alertId: string, files: File[]) {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`evidence_${index}`, file);
    });

    return this.api.post<{
      images: string[];
      videos: string[];
    }>(`/alerts/${alertId}/evidence`, formData);
  }

  // Get alert analytics
  async getAlertAnalytics(period: 'day' | 'week' | 'month' | 'year' = 'week') {
    return this.api.get<{
      period: string;
      data: Array<{
        date: string;
        total: number;
        active: number;
        resolved: number;
        highRisk: number;
      }>;
    }>(`/alerts/analytics?period=${period}`);
  }

  // Export alerts to CSV/Excel
  async exportAlerts(filters?: AlertFilters, format: 'csv' | 'excel' = 'csv') {
    const params = new URLSearchParams({
      format,
      ...filters,
    });

    return this.api.get<Blob>(`/alerts/export?${params}`, {
      responseType: 'blob'
    });
  }

  // Real-time alert subscription (WebSocket)
  subscribeToAlerts(callback: (alert: Alert) => void) {
    // This would typically use WebSocket or Server-Sent Events
    // For now, we'll simulate with polling
    const interval = setInterval(async () => {
      try {
        const recentAlerts = await this.getRecentAlerts(1);
        if (recentAlerts.length > 0) {
          callback(recentAlerts[0]);
        }
      } catch (error) {
        console.error('Error fetching real-time alerts:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }
}

export const alertService = new AlertService();
export default alertService;