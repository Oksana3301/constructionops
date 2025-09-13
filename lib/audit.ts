'use client';

// Types untuk audit system
export interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: string;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failed' | 'warning';
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'authentication' | 'authorization' | 'data_access' | 'data_modification' | 'system' | 'security';
  metadata?: Record<string, any>;
}

export interface AuditFilter {
  searchTerm?: string;
  status?: string;
  category?: string;
  severity?: string;
  dateFrom?: Date;
  dateTo?: Date;
  userId?: string;
  resource?: string;
}

export interface AuditStats {
  total: number;
  success: number;
  failed: number;
  warning: number;
  critical: number;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
  byUser: Record<string, number>;
}

// Audit service class
export class AuditService {
  private static instance: AuditService;
  private logs: AuditLog[] = [];
  private listeners: ((log: AuditLog) => void)[] = [];

  static getInstance(): AuditService {
    if (!AuditService.instance) {
      AuditService.instance = new AuditService();
    }
    return AuditService.instance;
  }

  // Log audit event
  async logEvent(event: Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress' | 'userAgent'>): Promise<void> {
    const auditLog: AuditLog = {
      ...event,
      id: crypto.randomUUID(),
      timestamp: new Date(),
      ipAddress: await this.getClientIP(),
      userAgent: navigator.userAgent
    };

    // Add to local storage
    this.logs.push(auditLog);
    this.saveToStorage();

    // Notify listeners
    this.listeners.forEach(listener => listener(auditLog));

    // Send to server (in real implementation)
    try {
      await this.sendToServer(auditLog);
    } catch (error) {
      console.error('Failed to send audit log to server:', error);
    }
  }

  // Get client IP (mock implementation)
  private async getClientIP(): Promise<string> {
    try {
      // In real implementation, this would be handled by the server
      return '192.168.1.100';
    } catch {
      return 'unknown';
    }
  }

  // Send to server (mock implementation)
  private async sendToServer(log: AuditLog): Promise<void> {
    // In real implementation, send to audit API endpoint
    console.log('Audit log sent to server:', log);
  }

  // Get all logs with filtering
  getLogs(filter?: AuditFilter): AuditLog[] {
    let filtered = [...this.logs];

    if (filter) {
      if (filter.searchTerm) {
        const term = filter.searchTerm.toLowerCase();
        filtered = filtered.filter(log => 
          log.userName.toLowerCase().includes(term) ||
          log.action.toLowerCase().includes(term) ||
          log.resource.toLowerCase().includes(term) ||
          log.details.toLowerCase().includes(term)
        );
      }

      if (filter.status && filter.status !== 'all') {
        filtered = filtered.filter(log => log.status === filter.status);
      }

      if (filter.category && filter.category !== 'all') {
        filtered = filtered.filter(log => log.category === filter.category);
      }

      if (filter.severity && filter.severity !== 'all') {
        filtered = filtered.filter(log => log.severity === filter.severity);
      }

      if (filter.dateFrom) {
        filtered = filtered.filter(log => log.timestamp >= filter.dateFrom!);
      }

      if (filter.dateTo) {
        filtered = filtered.filter(log => log.timestamp <= filter.dateTo!);
      }

      if (filter.userId) {
        filtered = filtered.filter(log => log.userId === filter.userId);
      }

      if (filter.resource) {
        filtered = filtered.filter(log => log.resource === filter.resource);
      }
    }

    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  // Get audit statistics
  getStats(filter?: AuditFilter): AuditStats {
    const logs = this.getLogs(filter);
    
    const stats: AuditStats = {
      total: logs.length,
      success: logs.filter(log => log.status === 'success').length,
      failed: logs.filter(log => log.status === 'failed').length,
      warning: logs.filter(log => log.status === 'warning').length,
      critical: logs.filter(log => log.severity === 'critical').length,
      byCategory: {},
      bySeverity: {},
      byUser: {}
    };

    // Count by category
    logs.forEach(log => {
      stats.byCategory[log.category] = (stats.byCategory[log.category] || 0) + 1;
      stats.bySeverity[log.severity] = (stats.bySeverity[log.severity] || 0) + 1;
      stats.byUser[log.userName] = (stats.byUser[log.userName] || 0) + 1;
    });

    return stats;
  }

  // Subscribe to audit events
  subscribe(listener: (log: AuditLog) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Load from localStorage
  loadFromStorage(): void {
    try {
      const stored = localStorage.getItem('audit_logs');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.logs = parsed.map((log: any) => ({
          ...log,
          timestamp: new Date(log.timestamp)
        }));
      }
    } catch (error) {
      console.error('Failed to load audit logs from storage:', error);
    }
  }

  // Save to localStorage
  private saveToStorage(): void {
    try {
      // Keep only last 1000 logs in localStorage
      const logsToSave = this.logs.slice(-1000);
      localStorage.setItem('audit_logs', JSON.stringify(logsToSave));
    } catch (error) {
      console.error('Failed to save audit logs to storage:', error);
    }
  }

  // Clear all logs
  clearLogs(): void {
    this.logs = [];
    localStorage.removeItem('audit_logs');
  }

  // Export logs
  exportLogs(format: 'csv' | 'json', filter?: AuditFilter): string {
    const logs = this.getLogs(filter);
    
    if (format === 'csv') {
      const headers = [
        'timestamp', 'user', 'role', 'action', 'resource', 'status', 
        'severity', 'category', 'details', 'ipAddress'
      ];
      
      const csvRows = logs.map(log => [
        log.timestamp.toISOString(),
        log.userName,
        log.userRole,
        log.action,
        log.resource,
        log.status,
        log.severity,
        log.category,
        `"${log.details.replace(/"/g, '""')}"`,
        log.ipAddress
      ]);
      
      return [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');
    } else {
      return JSON.stringify(logs, null, 2);
    }
  }
}

// Audit action types
export const AUDIT_ACTIONS = {
  // Authentication
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  LOGIN_FAILED: 'LOGIN_FAILED',
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  PASSWORD_RESET: 'PASSWORD_RESET',
  
  // Authorization
  ACCESS_GRANTED: 'ACCESS_GRANTED',
  ACCESS_DENIED: 'ACCESS_DENIED',
  PERMISSION_CHANGE: 'PERMISSION_CHANGE',
  ROLE_CHANGE: 'ROLE_CHANGE',
  
  // Data Operations
  CREATE: 'CREATE',
  READ: 'READ',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  EXPORT: 'EXPORT',
  IMPORT: 'IMPORT',
  
  // QC Operations
  QC_CREATE: 'QC_CREATE',
  QC_UPDATE: 'QC_UPDATE',
  QC_APPROVE: 'QC_APPROVE',
  QC_REJECT: 'QC_REJECT',
  QC_EXPORT: 'QC_EXPORT',
  
  // Material Operations
  MATERIAL_ADD: 'MATERIAL_ADD',
  MATERIAL_UPDATE: 'MATERIAL_UPDATE',
  MATERIAL_REMOVE: 'MATERIAL_REMOVE',
  INVENTORY_UPDATE: 'INVENTORY_UPDATE',
  
  // System Operations
  SYSTEM_BACKUP: 'SYSTEM_BACKUP',
  SYSTEM_RESTORE: 'SYSTEM_RESTORE',
  SYSTEM_UPDATE: 'SYSTEM_UPDATE',
  SYSTEM_MAINTENANCE: 'SYSTEM_MAINTENANCE',
  
  // Settings
  SETTINGS_UPDATE: 'SETTINGS_UPDATE',
  USER_CREATE: 'USER_CREATE',
  USER_UPDATE: 'USER_UPDATE',
  USER_DELETE: 'USER_DELETE'
} as const;

// Audit categories
export const AUDIT_CATEGORIES = {
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  DATA_ACCESS: 'data_access',
  DATA_MODIFICATION: 'data_modification',
  SYSTEM: 'system',
  SECURITY: 'security'
} as const;

// Audit severity levels
export const AUDIT_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
} as const;

// Helper function to create audit log
export function createAuditLog(
  action: string,
  resource: string,
  details: string,
  options: {
    userId: string;
    userName: string;
    userRole: string;
    resourceId?: string;
    status?: AuditLog['status'];
    severity?: AuditLog['severity'];
    category?: AuditLog['category'];
    metadata?: Record<string, any>;
  }
): Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress' | 'userAgent'> {
  return {
    userId: options.userId,
    userName: options.userName,
    userRole: options.userRole,
    action,
    resource,
    resourceId: options.resourceId,
    details,
    status: options.status || 'success',
    severity: options.severity || 'low',
    category: options.category || 'data_access',
    metadata: options.metadata
  };
}

// React hook for audit logging
export function useAudit() {
  const auditService = AuditService.getInstance();
  
  const logEvent = async (event: Omit<AuditLog, 'id' | 'timestamp' | 'ipAddress' | 'userAgent'>) => {
    await auditService.logEvent(event);
  };
  
  const getLogs = (filter?: AuditFilter) => {
    return auditService.getLogs(filter);
  };
  
  const getStats = (filter?: AuditFilter) => {
    return auditService.getStats(filter);
  };
  
  const exportLogs = (format: 'csv' | 'json', filter?: AuditFilter) => {
    return auditService.exportLogs(format, filter);
  };
  
  return {
    logEvent,
    getLogs,
    getStats,
    exportLogs,
    subscribe: auditService.subscribe.bind(auditService),
    clearLogs: auditService.clearLogs.bind(auditService)
  };
}