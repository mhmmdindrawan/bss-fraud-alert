import { ApiClient } from '../api';

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'operator' | 'viewer';
  avatar?: string;
  phone?: string;
  department?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role: User['role'];
  phone?: string;
  department?: string;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  department?: string;
  role?: User['role'];
  isActive?: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserFilters {
  role?: User['role'];
  department?: string;
  isActive?: boolean;
  search?: string;
}

class UserService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  // Get all users with pagination and filters
  async getUsers(
    page: number = 1,
    limit: number = 10,
    filters?: UserFilters
  ) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    });

    return this.api.get<{
      users: User[];
      total: number;
      page: number;
      totalPages: number;
    }>(`/users?${params}`);
  }

  // Get user by ID
  async getUser(id: string) {
    return this.api.get<User>(`/users/${id}`);
  }

  // Get current user profile
  async getCurrentUser() {
    return this.api.get<User>('/users/me');
  }

  // Create new user
  async createUser(data: CreateUserRequest) {
    return this.api.post<User>('/users', data);
  }

  // Update user
  async updateUser(id: string, data: UpdateUserRequest) {
    return this.api.patch<User>(`/users/${id}`, data);
  }

  // Update current user profile
  async updateProfile(data: Omit<UpdateUserRequest, 'role' | 'isActive'>) {
    return this.api.patch<User>('/users/me', data);
  }

  // Delete user
  async deleteUser(id: string) {
    return this.api.delete(`/users/${id}`);
  }

  // Change password
  async changePassword(data: ChangePasswordRequest) {
    return this.api.post('/users/me/change-password', data);
  }

  // Reset user password (admin only)
  async resetUserPassword(id: string) {
    return this.api.post<{ temporaryPassword: string }>(`/users/${id}/reset-password`);
  }

  // Upload user avatar
  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.api.post<{ avatarUrl: string }>('/users/me/avatar', formData);
  }

  // Activate/Deactivate user
  async toggleUserStatus(id: string, isActive: boolean) {
    return this.api.patch<User>(`/users/${id}/status`, { isActive });
  }

  // Get user activity log
  async getUserActivity(
    id: string,
    page: number = 1,
    limit: number = 10
  ) {
    return this.api.get<{
      activities: Array<{
        id: string;
        action: string;
        description: string;
        timestamp: string;
        ipAddress?: string;
        userAgent?: string;
      }>;
      total: number;
      page: number;
      totalPages: number;
    }>(`/users/${id}/activity?page=${page}&limit=${limit}`);
  }

  // Get users by role
  async getUsersByRole(role: User['role']) {
    return this.api.get<User[]>(`/users/role/${role}`);
  }

  // Get users by department
  async getUsersByDepartment(department: string) {
    return this.api.get<User[]>(`/users/department/${encodeURIComponent(department)}`);
  }

  // Search users
  async searchUsers(query: string, limit: number = 10) {
    return this.api.get<User[]>(`/users/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  }

  // Get user statistics
  async getUserStats() {
    return this.api.get<{
      totalUsers: number;
      activeUsers: number;
      usersByRole: Record<User['role'], number>;
      usersByDepartment: Record<string, number>;
      recentLogins: number;
    }>('/users/stats');
  }

  // Bulk operations
  async bulkUpdateUsers(userIds: string[], data: UpdateUserRequest) {
    return this.api.patch('/users/bulk', { userIds, data });
  }

  async bulkDeleteUsers(userIds: string[]) {
    return this.api.delete('/users/bulk', { userIds });
  }

  // Export users
  async exportUsers(filters?: UserFilters, format: 'csv' | 'excel' = 'csv') {
    const params = new URLSearchParams({
      format,
      ...filters,
    });

    return this.api.get<Blob>(`/users/export?${params}`, {
      responseType: 'blob'
    });
  }

  // Invite user
  async inviteUser(email: string, role: User['role'], department?: string) {
    return this.api.post('/users/invite', { email, role, department });
  }

  // Resend invitation
  async resendInvitation(email: string) {
    return this.api.post('/users/invite/resend', { email });
  }

  // Get user permissions
  async getUserPermissions(id: string) {
    return this.api.get<{
      permissions: string[];
      role: User['role'];
    }>(`/users/${id}/permissions`);
  }

  // Update user permissions (admin only)
  async updateUserPermissions(id: string, permissions: string[]) {
    return this.api.patch(`/users/${id}/permissions`, { permissions });
  }
}

export const userService = new UserService();
export default userService;