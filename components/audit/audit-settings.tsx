'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

// Mock components
function Label({ children, htmlFor, className }: { children: React.ReactNode; htmlFor?: string; className?: string }) {
  return <label htmlFor={htmlFor} className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}>{children}</label>;
}

function Switch({ checked, onCheckedChange, disabled }: { checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-primary' : 'bg-input'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function Separator({ className }: { className?: string }) {
  return <div className={`shrink-0 bg-border h-[1px] w-full ${className}`} />;
}
import { 
  Settings, 
  Shield, 
  Clock, 
  Database, 
  Bell, 
  Mail,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

// Types untuk audit settings
interface AuditSettings {
  retention: {
    enabled: boolean;
    days: number;
    autoArchive: boolean;
  };
  notifications: {
    email: boolean;
    push: boolean;
    threshold: 'low' | 'medium' | 'high' | 'critical';
    recipients: string[];
  };
  security: {
    encryptLogs: boolean;
    requireApproval: boolean;
    ipWhitelist: string[];
    sessionTimeout: number;
  };
  performance: {
    batchSize: number;
    compressionEnabled: boolean;
    indexingEnabled: boolean;
  };
}

// Mock data untuk settings
const defaultSettings: AuditSettings = {
  retention: {
    enabled: true,
    days: 365,
    autoArchive: true
  },
  notifications: {
    email: true,
    push: false,
    threshold: 'medium',
    recipients: ['admin@boardmate.com', 'security@boardmate.com']
  },
  security: {
    encryptLogs: true,
    requireApproval: false,
    ipWhitelist: ['192.168.1.0/24', '10.0.0.0/8'],
    sessionTimeout: 30
  },
  performance: {
    batchSize: 1000,
    compressionEnabled: true,
    indexingEnabled: true
  }
};

/**
 * Komponen untuk pengaturan audit system
 * Menyediakan konfigurasi untuk retention, notifications, security, dan performance
 */
export function AuditSettings() {
  const [settings, setSettings] = useState<AuditSettings>(defaultSettings);
  const [newRecipient, setNewRecipient] = useState('');
  const [newIpRange, setNewIpRange] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Handler untuk update settings
  const updateSettings = (section: keyof AuditSettings, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Handler untuk menambah email recipient
  const addRecipient = () => {
    if (newRecipient && !settings.notifications.recipients.includes(newRecipient)) {
      updateSettings('notifications', 'recipients', [...settings.notifications.recipients, newRecipient]);
      setNewRecipient('');
    }
  };

  // Handler untuk menghapus email recipient
  const removeRecipient = (email: string) => {
    updateSettings('notifications', 'recipients', 
      settings.notifications.recipients.filter(r => r !== email)
    );
  };

  // Handler untuk menambah IP range
  const addIpRange = () => {
    if (newIpRange && !settings.security.ipWhitelist.includes(newIpRange)) {
      updateSettings('security', 'ipWhitelist', [...settings.security.ipWhitelist, newIpRange]);
      setNewIpRange('');
    }
  };

  // Handler untuk menghapus IP range
  const removeIpRange = (ip: string) => {
    updateSettings('security', 'ipWhitelist', 
      settings.security.ipWhitelist.filter(i => i !== ip)
    );
  };

  // Handler untuk save settings
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Settings saved:', settings);
      // Show success message
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Handler untuk export settings
  const handleExport = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-settings-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Audit Settings</h2>
          <p className="text-muted-foreground">
            Configure audit logging, retention, and security settings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="retention" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="retention" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Retention
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Performance
          </TabsTrigger>
        </TabsList>

        {/* Retention Settings */}
        <TabsContent value="retention" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Data Retention Policy
              </CardTitle>
              <CardDescription>
                Configure how long audit logs are stored and archived
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Enable Retention Policy</Label>
                  <div className="text-sm text-muted-foreground">
                    Automatically manage audit log lifecycle
                  </div>
                </div>
                <Switch
                  checked={settings.retention.enabled}
                  onCheckedChange={(checked) => updateSettings('retention', 'enabled', checked)}
                />
              </div>

              <Separator />

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="retention-days">Retention Period (Days)</Label>
                  <Input
                    id="retention-days"
                    type="number"
                    value={settings.retention.days}
                    onChange={(e) => updateSettings('retention', 'days', parseInt(e.target.value))}
                    disabled={!settings.retention.enabled}
                  />
                  <div className="text-sm text-muted-foreground">
                    Logs older than this will be archived or deleted
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Auto Archive</Label>
                    <div className="text-sm text-muted-foreground">
                      Archive old logs instead of deleting them
                    </div>
                  </div>
                  <Switch
                    checked={settings.retention.autoArchive}
                    onCheckedChange={(checked) => updateSettings('retention', 'autoArchive', checked)}
                    disabled={!settings.retention.enabled}
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-blue-900">Storage Information</div>
                    <div className="text-sm text-blue-700 mt-1">
                      Current storage usage: ~2.3 GB • Estimated monthly growth: ~500 MB
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Alert Notifications
              </CardTitle>
              <CardDescription>
                Configure when and how to receive audit alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Email Notifications</Label>
                    <div className="text-sm text-muted-foreground">
                      Send alerts via email
                    </div>
                  </div>
                  <Switch
                    checked={settings.notifications.email}
                    onCheckedChange={(checked) => updateSettings('notifications', 'email', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Push Notifications</Label>
                    <div className="text-sm text-muted-foreground">
                      Send browser push notifications
                    </div>
                  </div>
                  <Switch
                    checked={settings.notifications.push}
                    onCheckedChange={(checked) => updateSettings('notifications', 'push', checked)}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label>Alert Threshold</Label>
                  <Select
                    value={settings.notifications.threshold}
                    onValueChange={(value) => updateSettings('notifications', 'threshold', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - All events</SelectItem>
                      <SelectItem value="medium">Medium - Warnings and above</SelectItem>
                      <SelectItem value="high">High - Errors and critical</SelectItem>
                      <SelectItem value="critical">Critical - Critical events only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label>Email Recipients</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter email address"
                      value={newRecipient}
                      onChange={(e) => setNewRecipient(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addRecipient()}
                    />
                    <Button onClick={addRecipient} variant="outline">
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {settings.notifications.recipients.map((email) => (
                      <Badge key={email} variant="secondary" className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {email}
                        <button
                          onClick={() => removeRecipient(email)}
                          className="ml-1 hover:text-red-600"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Configuration
              </CardTitle>
              <CardDescription>
                Configure security and access control settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Encrypt Audit Logs</Label>
                    <div className="text-sm text-muted-foreground">
                      Encrypt sensitive audit data at rest
                    </div>
                  </div>
                  <Switch
                    checked={settings.security.encryptLogs}
                    onCheckedChange={(checked) => updateSettings('security', 'encryptLogs', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Require Approval</Label>
                    <div className="text-sm text-muted-foreground">
                      Require admin approval for sensitive operations
                    </div>
                  </div>
                  <Switch
                    checked={settings.security.requireApproval}
                    onCheckedChange={(checked) => updateSettings('security', 'requireApproval', checked)}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="session-timeout">Session Timeout (Minutes)</Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSettings('security', 'sessionTimeout', parseInt(e.target.value))}
                  />
                </div>

                <div className="grid gap-2">
                  <Label>IP Whitelist</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter IP range (e.g., 192.168.1.0/24)"
                      value={newIpRange}
                      onChange={(e) => setNewIpRange(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addIpRange()}
                    />
                    <Button onClick={addIpRange} variant="outline">
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {settings.security.ipWhitelist.map((ip) => (
                      <Badge key={ip} variant="secondary" className="flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        {ip}
                        <button
                          onClick={() => removeIpRange(ip)}
                          className="ml-1 hover:text-red-600"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-yellow-900">Security Notice</div>
                    <div className="text-sm text-yellow-700 mt-1">
                      Changes to security settings will take effect immediately and may affect active sessions.
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Settings */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Performance Optimization
              </CardTitle>
              <CardDescription>
                Configure performance and storage optimization settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="batch-size">Batch Processing Size</Label>
                  <Input
                    id="batch-size"
                    type="number"
                    value={settings.performance.batchSize}
                    onChange={(e) => updateSettings('performance', 'batchSize', parseInt(e.target.value))}
                  />
                  <div className="text-sm text-muted-foreground">
                    Number of logs processed in each batch operation
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Enable Compression</Label>
                    <div className="text-sm text-muted-foreground">
                      Compress audit logs to save storage space
                    </div>
                  </div>
                  <Switch
                    checked={settings.performance.compressionEnabled}
                    onCheckedChange={(checked) => updateSettings('performance', 'compressionEnabled', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Enable Indexing</Label>
                    <div className="text-sm text-muted-foreground">
                      Create database indexes for faster search
                    </div>
                  </div>
                  <Switch
                    checked={settings.performance.indexingEnabled}
                    onCheckedChange={(checked) => updateSettings('performance', 'indexingEnabled', checked)}
                  />
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-green-900">Performance Status</div>
                    <div className="text-sm text-green-700 mt-1">
                      Current configuration provides optimal balance between performance and storage efficiency.
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AuditSettings;