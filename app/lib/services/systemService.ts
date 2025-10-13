import { ApiClient } from '../api';

// System Types
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  uptime: number;
  timestamp: string;
  services: ServiceStatus[];
  metrics: SystemMetrics;
}

export interface ServiceStatus {
  name: string;
  status: 'healthy' | 'unhealthy';
  responseTime: number;
  lastCheck: string;
  endpoint?: string;
  version?: string;
}

export interface SystemMetrics {
  cpu: {
    usage: number;
    cores: number;
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
  network: {
    bytesIn: number;
    bytesOut: number;
  };
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: string;
  service: string;
  userId?: string;
  metadata?: Record<string, any>;
}

export interface SystemConfig {
  id: string;
  key: string;
  value: any;
  description?: string;
  category: string;
  isEditable: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface BackupInfo {
  id: string;
  filename: string;
  size: number;
  createdAt: string;
  type: 'manual' | 'scheduled';
  status: 'completed' | 'failed' | 'in_progress';
}

class SystemService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  // System Health
  async getSystemHealth() {
    return this.api.get<SystemHealth>('/system/health');
  }

  async getServiceStatus(serviceName?: string) {
    const endpoint = serviceName 
      ? `/system/services/${serviceName}/status`
      : '/system/services/status';
    return this.api.get<ServiceStatus | ServiceStatus[]>(endpoint);
  }

  async restartService(serviceName: string) {
    return this.api.post(`/system/services/${serviceName}/restart`);
  }

  // System Metrics
  async getSystemMetrics(period: '1h' | '24h' | '7d' | '30d' = '1h') {
    return this.api.get<{
      period: string;
      data: Array<{
        timestamp: string;
        cpu: number;
        memory: number;
        disk: number;
        network: { in: number; out: number };
      }>;
    }>(`/system/metrics?period=${period}`);
  }

  async getRealTimeMetrics() {
    return this.api.get<SystemMetrics>('/system/metrics/realtime');
  }

  // System Logs
  async getSystemLogs(
    page: number = 1,
    limit: number = 50,
    filters?: {
      level?: SystemLog['level'];
      service?: string;
      dateFrom?: string;
      dateTo?: string;
      search?: string;
    }
  ) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    });

    return this.api.get<{
      logs: SystemLog[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/system/logs?${params}`);
  }

  async getLogsByLevel(level: SystemLog['level']) {
    return this.api.get<SystemLog[]>(`/system/logs/level/${level}`);
  }

  async exportLogs(
    filters?: {
      level?: SystemLog['level'];
      service?: string;
      dateFrom?: string;
      dateTo?: string;
    },
    format: 'csv' | 'json' = 'csv'
  ) {
    const params = new URLSearchParams({
      format,
      ...filters,
    });

    return this.api.get<Blob>(`/system/logs/export?${params}`, {
      responseType: 'blob'
    });
  }

  // System Configuration
  async getSystemConfig() {
    return this.api.get<SystemConfig[]>('/system/config');
  }

  async getConfigByCategory(category: string) {
    return this.api.get<SystemConfig[]>(`/system/config/category/${category}`);
  }

  async updateConfig(key: string, value: any) {
    return this.api.patch<SystemConfig>(`/system/config/${key}`, { value });
  }

  async resetConfig(key: string) {
    return this.api.post<SystemConfig>(`/system/config/${key}/reset`);
  }

  // Backup & Restore
  async getBackups() {
    return this.api.get<BackupInfo[]>('/system/backups');
  }

  async createBackup(description?: string) {
    return this.api.post<BackupInfo>('/system/backups', { description });
  }

  async downloadBackup(backupId: string) {
    return this.api.get<Blob>(`/system/backups/${backupId}/download`, {
      responseType: 'blob'
    });
  }

  async restoreBackup(backupId: string) {
    return this.api.post(`/system/backups/${backupId}/restore`);
  }

  async deleteBackup(backupId: string) {
    return this.api.delete(`/system/backups/${backupId}`);
  }

  // System Maintenance
  async getMaintenanceStatus() {
    return this.api.get<{
      isMaintenanceMode: boolean;
      scheduledMaintenance?: {
        startTime: string;
        endTime: string;
        description: string;
      };
    }>('/system/maintenance');
  }

  async enableMaintenanceMode(message?: string) {
    return this.api.post('/system/maintenance/enable', { message });
  }

  async disableMaintenanceMode() {
    return this.api.post('/system/maintenance/disable');
  }

  async scheduleMaintenanceMode(startTime: string, endTime: string, description: string) {
    return this.api.post('/system/maintenance/schedule', {
      startTime,
      endTime,
      description
    });
  }

  // System Updates
  async checkForUpdates() {
    return this.api.get<{
      hasUpdates: boolean;
      currentVersion: string;
      latestVersion?: string;
      updates?: Array<{
        version: string;
        description: string;
        releaseDate: string;
        critical: boolean;
      }>;
    }>('/system/updates/check');
  }

  async installUpdates() {
    return this.api.post('/system/updates/install');
  }

  async getUpdateHistory() {
    return this.api.get<Array<{
      version: string;
      installedAt: string;
      installedBy: string;
      status: 'success' | 'failed';
    }>>('/system/updates/history');
  }

  // System Statistics
  async getSystemStats() {
    return this.api.get<{
      uptime: number;
      totalRequests: number;
      errorRate: number;
      averageResponseTime: number;
      activeUsers: number;
      storageUsed: number;
      lastBackup: string;
    }>('/system/stats');
  }

  // System Notifications
  async getSystemNotifications() {
    return this.api.get<Array<{
      id: string;
      type: 'info' | 'warning' | 'error';
      title: string;
      message: string;
      timestamp: string;
      isRead: boolean;
    }>>('/system/notifications');
  }

  async markNotificationAsRead(notificationId: string) {
    return this.api.patch(`/system/notifications/${notificationId}/read`);
  }

  async clearAllNotifications() {
    return this.api.delete('/system/notifications');
  }

  // Real-time monitoring
  subscribeToSystemHealth(callback: (health: SystemHealth) => void) {
    // This would typically use WebSocket or Server-Sent Events
    const interval = setInterval(async () => {
      try {
        const health = await this.getSystemHealth();
        callback(health);
      } catch (error) {
        console.error('Error fetching system health:', error);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }

  subscribeToSystemLogs(callback: (log: SystemLog) => void) {
    // This would typically use WebSocket for real-time logs
    const interval = setInterval(async () => {
      try {
        const response = await this.getSystemLogs(1, 1);
        if (response.logs.length > 0) {
          callback(response.logs[0]);
        }
      } catch (error) {
        console.error('Error fetching system logs:', error);
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }
}

export const systemService = new SystemService();
export default systemService;