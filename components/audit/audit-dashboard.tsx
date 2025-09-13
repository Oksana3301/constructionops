'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Simple Progress component (mock implementation)
function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={`w-full bg-gray-200 rounded-full h-2 ${className}`}>
      <div 
        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
// Simple chart components (mock implementation)
function SimpleChart({ data, type = 'bar' }: { data: any[]; type?: 'bar' | 'pie' | 'line' | 'area' }) {
  return (
    <div className="flex items-center justify-center h-full bg-gray-50 rounded border-2 border-dashed border-gray-300">
      <div className="text-center">
        <div className="text-lg font-medium text-gray-600">Chart Placeholder</div>
        <div className="text-sm text-gray-500">{data.length} data points</div>
        <div className="text-xs text-gray-400">Type: {type}</div>
      </div>
    </div>
  );
}
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Database, 
  Eye, 
  FileText, 
  Settings, 
  Shield, 
  TrendingUp, 
  User, 
  Users, 
  XCircle 
} from 'lucide-react';
import { AuditLog, AuditStats, useAudit } from '@/lib/audit';
import { cn } from '@/lib/utils';

// Simple Progress component
function SimpleProgress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('w-full bg-gray-200 rounded-full h-2', className)}>
      <div 
        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}

// Color schemes for charts
const COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#6366f1',
  secondary: '#8b5cf6'
};

const SEVERITY_COLORS = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444'
};

const STATUS_COLORS = {
  success: '#10b981',
  failed: '#ef4444',
  warning: '#f59e0b'
};

interface AuditDashboardProps {
  logs: AuditLog[];
  stats: AuditStats;
  className?: string;
}

export function AuditDashboard({ logs, stats, className }: AuditDashboardProps) {
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [selectedMetric, setSelectedMetric] = useState<'events' | 'users' | 'resources'>('events');

  // Filter logs by time range
  const filteredLogs = useMemo(() => {
    const now = new Date();
    const ranges = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };
    
    const cutoff = new Date(now.getTime() - ranges[timeRange]);
    return logs.filter(log => log.timestamp >= cutoff);
  }, [logs, timeRange]);

  // Prepare chart data
  const chartData = useMemo(() => {
    const hourlyData: Record<string, any> = {};
    const categoryData: Record<string, number> = {};
    const severityData: Record<string, number> = {};
    const statusData: Record<string, number> = {};
    const userActivityData: Record<string, number> = {};

    filteredLogs.forEach(log => {
      // Hourly distribution
      const hour = log.timestamp.getHours();
      const hourKey = `${hour.toString().padStart(2, '0')}:00`;
      if (!hourlyData[hourKey]) {
        hourlyData[hourKey] = { time: hourKey, events: 0, success: 0, failed: 0, warning: 0 };
      }
      hourlyData[hourKey].events++;
      hourlyData[hourKey][log.status]++;

      // Category distribution
      categoryData[log.category] = (categoryData[log.category] || 0) + 1;

      // Severity distribution
      severityData[log.severity] = (severityData[log.severity] || 0) + 1;

      // Status distribution
      statusData[log.status] = (statusData[log.status] || 0) + 1;

      // User activity
      userActivityData[log.userName] = (userActivityData[log.userName] || 0) + 1;
    });

    return {
      hourly: Object.values(hourlyData).sort((a: any, b: any) => a.time.localeCompare(b.time)),
      category: Object.entries(categoryData).map(([name, value]) => ({ name, value })),
      severity: Object.entries(severityData).map(([name, value]) => ({ name, value })),
      status: Object.entries(statusData).map(([name, value]) => ({ name, value })),
      userActivity: Object.entries(userActivityData)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10)
    };
  }, [filteredLogs]);

  // Real-time metrics
  const realtimeMetrics = useMemo(() => {
    const last5Minutes = filteredLogs.filter(
      log => log.timestamp >= new Date(Date.now() - 5 * 60 * 1000)
    );
    
    const last1Hour = filteredLogs.filter(
      log => log.timestamp >= new Date(Date.now() - 60 * 60 * 1000)
    );

    return {
      eventsLast5Min: last5Minutes.length,
      eventsLastHour: last1Hour.length,
      errorRate: (last1Hour.filter(log => log.status === 'failed').length / Math.max(last1Hour.length, 1)) * 100,
      criticalEvents: last1Hour.filter(log => log.severity === 'critical').length,
      uniqueUsers: new Set(last1Hour.map(log => log.userId)).size,
      topResource: Object.entries(
        last1Hour.reduce((acc, log) => {
          acc[log.resource] = (acc[log.resource] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ).sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'
    };
  }, [filteredLogs]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Audit Analytics Dashboard</h2>
        <div className="flex gap-2">
          {(['1h', '24h', '7d', '30d'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* Real-time Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Events (5min)</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realtimeMetrics.eventsLast5Min}</div>
            <p className="text-xs text-muted-foreground">Real-time activity</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hourly Events</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{realtimeMetrics.eventsLastHour}</div>
            <p className="text-xs text-muted-foreground">Last hour</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {realtimeMetrics.errorRate.toFixed(1)}%
            </div>
            <SimpleProgress value={realtimeMetrics.errorRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {realtimeMetrics.criticalEvents}
            </div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {realtimeMetrics.uniqueUsers}
            </div>
            <p className="text-xs text-muted-foreground">Last hour</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Resource</CardTitle>
            <Database className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold truncate">
              {realtimeMetrics.topResource}
            </div>
            <p className="text-xs text-muted-foreground">Most accessed</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="users">User Activity</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Event Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <SimpleChart data={chartData.hourly} type="area" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status Distribution Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <SimpleChart data={chartData.hourly} type="area" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Events by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <SimpleChart data={chartData.category} type="pie" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Events by Severity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <SimpleChart data={chartData.severity} type="bar" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <SimpleChart data={chartData.userActivity} type="bar" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Security Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredLogs
                    .filter(log => log.category === 'security' || log.severity === 'critical')
                    .slice(0, 5)
                    .map((log, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center gap-3">
                          <Shield className="w-4 h-4 text-red-500" />
                          <div>
                            <div className="font-medium">{log.action}</div>
                            <div className="text-sm text-muted-foreground">{log.userName}</div>
                          </div>
                        </div>
                        <Badge variant={log.status === 'failed' ? 'destructive' : 'secondary'}>
                          {log.severity}
                        </Badge>
                      </div>
                    ))
                  }
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Failed Login Attempts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredLogs
                    .filter(log => log.action.includes('LOGIN') && log.status === 'failed')
                    .slice(0, 5)
                    .map((log, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center gap-3">
                          <User className="w-4 h-4 text-orange-500" />
                          <div>
                            <div className="font-medium">{log.userName}</div>
                            <div className="text-sm text-muted-foreground font-mono">{log.ipAddress}</div>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {log.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  }
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}