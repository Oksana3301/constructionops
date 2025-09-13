'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AuditDashboard } from '@/components/audit/audit-dashboard';
import { AuditSettings } from '@/components/audit/audit-settings';
import { AuditReports } from '@/components/audit/audit-reports';
// Simple Calendar component mock
function Calendar({ selected, onSelect, className }: { selected?: Date; onSelect?: (date: Date) => void; className?: string }) {
  return (
    <div className={`p-3 ${className}`}>
      <input 
        type="date" 
        onChange={(e) => onSelect?.(new Date(e.target.value))}
        className="w-full p-2 border rounded"
      />
    </div>
  );
}

// Simple Popover components mock
function Popover({ children }: { children: React.ReactNode }) {
  return <div className="relative">{children}</div>;
}

function PopoverTrigger({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) {
  return <div>{children}</div>;
}

function PopoverContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`absolute z-50 bg-white border rounded-md shadow-lg p-4 ${className}`}>
      {children}
    </div>
  );
}
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CalendarIcon, Download, Filter, Search, Eye, AlertTriangle, CheckCircle, XCircle, Clock, User, FileText, Settings, Database } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

// Types untuk audit log
interface AuditLog {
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

// Types for audit stats
interface AuditStats {
  total: number;
  success: number;
  failed: number;
  warning: number;
  critical: number;
  byCategory: {
    authentication: number;
    authorization: number;
    data_access: number;
    data_modification: number;
    system: number;
    security: number;
  };
  bySeverity: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  byUser: {
    [key: string]: number;
  };
}

// Mock stats for dashboard
const mockStats: AuditStats = {
  total: 1247,
  success: 1180,
  failed: 45,
  warning: 19,
  critical: 3,
  byCategory: {
    authentication: 320,
    authorization: 180,
    data_access: 450,
    data_modification: 200,
    system: 67,
    security: 30
  },
  bySeverity: {
    low: 890,
    medium: 334,
    high: 20,
    critical: 3
  },
  byUser: {
    'admin': 450,
    'manager1': 320,
    'staff1': 280,
    'staff2': 197
  }
};

// Mock data untuk audit logs
const mockAuditLogs: AuditLog[] = [
  {
    id: '1',
    timestamp: new Date('2024-01-15T10:30:00'),
    userId: 'user-123',
    userName: 'John Doe',
    userRole: 'Project Manager',
    action: 'CREATE_QC_INSPECTION',
    resource: 'QC Inspection',
    resourceId: 'qc-456',
    details: 'Created new QC inspection for Foundation Work - Block A',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    status: 'success',
    severity: 'medium',
    category: 'data_modification',
    metadata: { projectId: 'proj-789', inspectionType: 'foundation' }
  },
  {
    id: '2',
    timestamp: new Date('2024-01-15T09:45:00'),
    userId: 'user-456',
    userName: 'Jane Smith',
    userRole: 'QC Inspector',
    action: 'LOGIN_ATTEMPT',
    resource: 'Authentication',
    details: 'Failed login attempt - invalid password',
    ipAddress: '192.168.1.105',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
    status: 'failed',
    severity: 'high',
    category: 'authentication'
  },
  {
    id: '3',
    timestamp: new Date('2024-01-15T08:20:00'),
    userId: 'user-789',
    userName: 'Mike Johnson',
    userRole: 'Site Supervisor',
    action: 'UPDATE_MATERIAL_INVENTORY',
    resource: 'Material Inventory',
    resourceId: 'mat-321',
    details: 'Updated cement inventory quantity from 500 to 450 bags',
    ipAddress: '192.168.1.110',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    status: 'success',
    severity: 'low',
    category: 'data_modification',
    metadata: { previousQuantity: 500, newQuantity: 450, materialType: 'cement' }
  },
  {
    id: '4',
    timestamp: new Date('2024-01-15T07:15:00'),
    userId: 'system',
    userName: 'System',
    userRole: 'System',
    action: 'BACKUP_COMPLETED',
    resource: 'Database',
    details: 'Daily database backup completed successfully',
    ipAddress: '127.0.0.1',
    userAgent: 'System/1.0',
    status: 'success',
    severity: 'low',
    category: 'system'
  },
  {
    id: '5',
    timestamp: new Date('2024-01-14T16:30:00'),
    userId: 'user-111',
    userName: 'Sarah Wilson',
    userRole: 'Admin',
    action: 'DELETE_USER_ACCOUNT',
    resource: 'User Management',
    resourceId: 'user-999',
    details: 'Deleted inactive user account: temp.worker@company.com',
    ipAddress: '192.168.1.115',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    status: 'success',
    severity: 'critical',
    category: 'authorization',
    metadata: { deletedUserEmail: 'temp.worker@company.com', reason: 'account_cleanup' }
  }
];

// Komponen untuk status badge
function StatusBadge({ status }: { status: AuditLog['status'] }) {
  const variants = {
    success: 'bg-green-100 text-green-800 border-green-200',
    failed: 'bg-red-100 text-red-800 border-red-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  };

  const icons = {
    success: CheckCircle,
    failed: XCircle,
    warning: AlertTriangle
  };

  const Icon = icons[status];

  return (
    <Badge className={cn('flex items-center gap-1', variants[status])}>
      <Icon className="w-3 h-3" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

// Komponen untuk severity badge
function SeverityBadge({ severity }: { severity: AuditLog['severity'] }) {
  const variants = {
    low: 'bg-blue-100 text-blue-800 border-blue-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    critical: 'bg-red-100 text-red-800 border-red-200'
  };

  return (
    <Badge className={cn('text-xs', variants[severity])}>
      {severity.toUpperCase()}
    </Badge>
  );
}

// Komponen untuk category icon
function CategoryIcon({ category }: { category: AuditLog['category'] }) {
  const icons = {
    authentication: User,
    authorization: Settings,
    data_access: Eye,
    data_modification: FileText,
    system: Database,
    security: AlertTriangle
  };

  const Icon = icons[category];
  return <Icon className="w-4 h-4" />;
}

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Filter logs berdasarkan kriteria
  useEffect(() => {
    let filtered = logs;

    // Filter berdasarkan search term
    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter berdasarkan status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(log => log.status === selectedStatus);
    }

    // Filter berdasarkan category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(log => log.category === selectedCategory);
    }

    // Filter berdasarkan severity
    if (selectedSeverity !== 'all') {
      filtered = filtered.filter(log => log.severity === selectedSeverity);
    }

    // Filter berdasarkan date range
    if (dateRange.from) {
      filtered = filtered.filter(log => log.timestamp >= dateRange.from!);
    }
    if (dateRange.to) {
      filtered = filtered.filter(log => log.timestamp <= dateRange.to!);
    }

    setFilteredLogs(filtered);
    setCurrentPage(1);
  }, [logs, searchTerm, selectedStatus, selectedCategory, selectedSeverity, dateRange]);

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  // Export functionality
  const handleExport = (format: 'csv' | 'json') => {
    const dataToExport = filteredLogs.map(log => ({
      timestamp: log.timestamp.toISOString(),
      user: log.userName,
      role: log.userRole,
      action: log.action,
      resource: log.resource,
      status: log.status,
      severity: log.severity,
      category: log.category,
      details: log.details,
      ipAddress: log.ipAddress
    }));

    if (format === 'csv') {
      const headers = Object.keys(dataToExport[0] || {});
      const csvContent = [
        headers.join(','),
        ...dataToExport.map(row => headers.map(header => `"${String(row[header as keyof typeof row])}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const today = new Date().toISOString().split('T')[0];
      a.download = `audit-logs-${today}.csv`;
      a.click();
    } else {
      const jsonContent = JSON.stringify(dataToExport, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const today = new Date().toISOString().split('T')[0];
      a.download = `audit-logs-${today}.json`;
      a.click();
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedCategory('all');
    setSelectedSeverity('all');
    setDateRange({});
  };

  // Statistics
  const stats = {
    total: logs.length,
    success: logs.filter(log => log.status === 'success').length,
    failed: logs.filter(log => log.status === 'failed').length,
    critical: logs.filter(log => log.severity === 'critical').length
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Trail</h1>
          <p className="text-muted-foreground">
            Monitor and track all system activities and user actions
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleExport('csv')} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={() => handleExport('json')} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">All audit events</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.success}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.success / stats.total) * 100).toFixed(1)}% success rate
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.failed / stats.total) * 100).toFixed(1)}% failure rate
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.critical}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Status Filter */}
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="authentication">Authentication</SelectItem>
                <SelectItem value="authorization">Authorization</SelectItem>
                <SelectItem value="data_access">Data Access</SelectItem>
                <SelectItem value="data_modification">Data Modification</SelectItem>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="security">Security</SelectItem>
              </SelectContent>
            </Select>

            {/* Severity Filter */}
            <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>

            {/* Reset Button */}
            <Button onClick={resetFilters} variant="outline">
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="logs">Audit Logs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Audit Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          {/* Audit Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Audit Logs</CardTitle>
              <p className="text-sm text-muted-foreground">
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredLogs.length)} of {filteredLogs.length} events
              </p>
            </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        {format(log.timestamp, 'MMM dd, HH:mm:ss')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{log.userName}</div>
                        <div className="text-xs text-muted-foreground">{log.userRole}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{log.action}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <CategoryIcon category={log.category} />
                        {log.resource}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={log.status} />
                    </TableCell>
                    <TableCell>
                      <SeverityBadge severity={log.severity} />
                    </TableCell>
                    <TableCell className="capitalize">{log.category.replace('_', ' ')}</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedLog(log)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Audit Log Details</DialogTitle>
                          </DialogHeader>
                          {selectedLog && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium">Timestamp</label>
                                  <p className="text-sm text-muted-foreground font-mono">
                                    {selectedLog.timestamp.toISOString()}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">User</label>
                                  <p className="text-sm text-muted-foreground">
                                    {selectedLog.userName} ({selectedLog.userRole})
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Action</label>
                                  <p className="text-sm text-muted-foreground font-mono">
                                    {selectedLog.action}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Resource</label>
                                  <p className="text-sm text-muted-foreground">
                                    {selectedLog.resource}
                                    {selectedLog.resourceId && (
                                      <span className="ml-2 font-mono">({selectedLog.resourceId})</span>
                                    )}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Status</label>
                                  <div className="mt-1">
                                    <StatusBadge status={selectedLog.status} />
                                  </div>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Severity</label>
                                  <div className="mt-1">
                                    <SeverityBadge severity={selectedLog.severity} />
                                  </div>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">IP Address</label>
                                  <p className="text-sm text-muted-foreground font-mono">
                                    {selectedLog.ipAddress}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium">Category</label>
                                  <p className="text-sm text-muted-foreground capitalize">
                                    {selectedLog.category.replace('_', ' ')}
                                  </p>
                                </div>
                              </div>
                              
                              <div>
                                <label className="text-sm font-medium">Details</label>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {selectedLog.details}
                                </p>
                              </div>
                              
                              <div>
                                <label className="text-sm font-medium">User Agent</label>
                                <p className="text-sm text-muted-foreground font-mono break-all">
                                  {selectedLog.userAgent}
                                </p>
                              </div>
                              
                              {selectedLog.metadata && (
                                <div>
                                  <label className="text-sm font-medium">Metadata</label>
                                  <pre className="text-xs bg-muted p-3 rounded-md mt-1 overflow-auto">
                                    {JSON.stringify(selectedLog.metadata, null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
              <AuditDashboard logs={filteredLogs} stats={mockStats} />
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <AuditReports />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <AuditSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}