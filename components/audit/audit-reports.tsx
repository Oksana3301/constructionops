'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Calendar, 
  TrendingUp, 
  Users, 
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  Filter,
  RefreshCw,
  Mail,
  Share
} from 'lucide-react';

// Mock components untuk UI yang tidak tersedia
function Label({ children, htmlFor, className }: { children: React.ReactNode; htmlFor?: string; className?: string }) {
  return <label htmlFor={htmlFor} className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}>{children}</label>;
}

function DatePicker({ value, onChange, placeholder }: { value?: Date; onChange: (date: Date | undefined) => void; placeholder?: string }) {
  return (
    <Input
      type="date"
      value={value ? value.toISOString().split('T')[0] : ''}
      onChange={(e) => onChange(e.target.value ? new Date(e.target.value) : undefined)}
      placeholder={placeholder}
    />
  );
}

// Types untuk reports
interface ReportConfig {
  name: string;
  type: 'summary' | 'detailed' | 'compliance' | 'security';
  dateRange: {
    start: Date;
    end: Date;
  };
  filters: {
    categories: string[];
    severity: string[];
    users: string[];
  };
  format: 'pdf' | 'excel' | 'csv' | 'json';
  schedule?: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    recipients: string[];
  };
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: ReportConfig['type'];
  icon: React.ReactNode;
  defaultFilters: ReportConfig['filters'];
}

// Mock data untuk report templates
const reportTemplates: ReportTemplate[] = [
  {
    id: 'security-summary',
    name: 'Security Summary',
    description: 'Overview of security events and incidents',
    type: 'security',
    icon: <AlertTriangle className="h-5 w-5" />,
    defaultFilters: {
      categories: ['security', 'authentication'],
      severity: ['high', 'critical'],
      users: []
    }
  },
  {
    id: 'user-activity',
    name: 'User Activity Report',
    description: 'Detailed user actions and system usage',
    type: 'detailed',
    icon: <Users className="h-5 w-5" />,
    defaultFilters: {
      categories: ['user_action', 'system_access'],
      severity: ['info', 'warning'],
      users: []
    }
  },
  {
    id: 'compliance-audit',
    name: 'Compliance Audit',
    description: 'Regulatory compliance and audit trail',
    type: 'compliance',
    icon: <CheckCircle className="h-5 w-5" />,
    defaultFilters: {
      categories: ['compliance', 'data_access'],
      severity: ['info', 'warning', 'high'],
      users: []
    }
  },
  {
    id: 'system-performance',
    name: 'System Performance',
    description: 'System performance metrics and trends',
    type: 'summary',
    icon: <TrendingUp className="h-5 w-5" />,
    defaultFilters: {
      categories: ['system', 'performance'],
      severity: ['info', 'warning'],
      users: []
    }
  }
];

// Mock data untuk scheduled reports
const scheduledReports = [
  {
    id: '1',
    name: 'Daily Security Summary',
    type: 'security',
    frequency: 'daily',
    nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
    recipients: ['admin@boardmate.com'],
    status: 'active'
  },
  {
    id: '2',
    name: 'Weekly Compliance Report',
    type: 'compliance',
    frequency: 'weekly',
    nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    recipients: ['compliance@boardmate.com', 'audit@boardmate.com'],
    status: 'active'
  },
  {
    id: '3',
    name: 'Monthly User Activity',
    type: 'detailed',
    frequency: 'monthly',
    nextRun: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    recipients: ['hr@boardmate.com'],
    status: 'paused'
  }
];

/**
 * Komponen untuk audit reports dan analytics
 * Menyediakan template reports, custom report builder, dan scheduled reports
 */
export function AuditReports() {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    name: '',
    type: 'summary',
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      end: new Date()
    },
    filters: {
      categories: [],
      severity: [],
      users: []
    },
    format: 'pdf'
  });
  const [isGenerating, setIsGenerating] = useState(false);

  // Handler untuk memilih template
  const selectTemplate = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setReportConfig(prev => ({
      ...prev,
      name: template.name,
      type: template.type,
      filters: template.defaultFilters
    }));
  };

  // Handler untuk generate report
  const generateReport = async () => {
    setIsGenerating(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Generating report:', reportConfig);
      
      // Simulate file download
      const filename = `${reportConfig.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.${reportConfig.format}`;
      console.log('Report generated:', filename);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handler untuk schedule report
  const scheduleReport = () => {
    console.log('Scheduling report:', reportConfig);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Audit Reports</h2>
          <p className="text-muted-foreground">
            Generate comprehensive audit reports and analytics
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="custom" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Custom Report
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Scheduled
          </TabsTrigger>
        </TabsList>

        {/* Report Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
            {reportTemplates.map((template) => (
              <Card 
                key={template.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => selectTemplate(template)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {template.icon}
                    </div>
                    <div>
                      <div className="text-lg">{template.name}</div>
                      <Badge variant="outline" className="mt-1">
                        {template.type}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {template.defaultFilters.categories.length} categories • 
                      {template.defaultFilters.severity.length} severity levels
                    </div>
                    <Button 
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        selectTemplate(template);
                        generateReport();
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Generate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedTemplate && (
            <Card>
              <CardHeader>
                <CardTitle>Quick Generate: {selectedTemplate.name}</CardTitle>
                <CardDescription>
                  Generate report with default settings or customize below
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Date Range</Label>
                    <div className="flex gap-2">
                      <DatePicker
                        value={reportConfig.dateRange.start}
                        onChange={(date) => setReportConfig(prev => ({
                          ...prev,
                          dateRange: { ...prev.dateRange, start: date || new Date() }
                        }))}
                      />
                      <DatePicker
                        value={reportConfig.dateRange.end}
                        onChange={(date) => setReportConfig(prev => ({
                          ...prev,
                          dateRange: { ...prev.dateRange, end: date || new Date() }
                        }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Format</Label>
                    <Select
                      value={reportConfig.format}
                      onValueChange={(value: any) => setReportConfig(prev => ({ ...prev, format: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">PDF Document</SelectItem>
                        <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                        <SelectItem value="csv">CSV File</SelectItem>
                        <SelectItem value="json">JSON Data</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={generateReport} disabled={isGenerating}>
                    <Download className="h-4 w-4 mr-2" />
                    {isGenerating ? 'Generating...' : 'Generate Report'}
                  </Button>
                  <Button variant="outline" onClick={scheduleReport}>
                    <Clock className="h-4 w-4 mr-2" />
                    Schedule
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Custom Report Builder */}
        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Custom Report Builder</CardTitle>
              <CardDescription>
                Build a custom audit report with specific filters and parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="report-name">Report Name</Label>
                  <Input
                    id="report-name"
                    placeholder="Enter report name"
                    value={reportConfig.name}
                    onChange={(e) => setReportConfig(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Report Type</Label>
                    <Select
                      value={reportConfig.type}
                      onValueChange={(value: any) => setReportConfig(prev => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="summary">Summary Report</SelectItem>
                        <SelectItem value="detailed">Detailed Report</SelectItem>
                        <SelectItem value="compliance">Compliance Report</SelectItem>
                        <SelectItem value="security">Security Report</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Output Format</Label>
                    <Select
                      value={reportConfig.format}
                      onValueChange={(value: any) => setReportConfig(prev => ({ ...prev, format: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">PDF Document</SelectItem>
                        <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                        <SelectItem value="csv">CSV File</SelectItem>
                        <SelectItem value="json">JSON Data</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <div className="grid gap-2 md:grid-cols-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">Start Date</Label>
                      <DatePicker
                        value={reportConfig.dateRange.start}
                        onChange={(date) => setReportConfig(prev => ({
                          ...prev,
                          dateRange: { ...prev.dateRange, start: date || new Date() }
                        }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">End Date</Label>
                      <DatePicker
                        value={reportConfig.dateRange.end}
                        onChange={(date) => setReportConfig(prev => ({
                          ...prev,
                          dateRange: { ...prev.dateRange, end: date || new Date() }
                        }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label>Filters</Label>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label className="text-sm">Categories</Label>
                      <div className="space-y-1">
                        {['security', 'user_action', 'system', 'compliance', 'data_access'].map((category) => (
                          <label key={category} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={reportConfig.filters.categories.includes(category)}
                              onChange={(e) => {
                                const categories = e.target.checked
                                  ? [...reportConfig.filters.categories, category]
                                  : reportConfig.filters.categories.filter(c => c !== category);
                                setReportConfig(prev => ({
                                  ...prev,
                                  filters: { ...prev.filters, categories }
                                }));
                              }}
                              className="rounded"
                            />
                            <span className="text-sm capitalize">{category.replace('_', ' ')}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Severity</Label>
                      <div className="space-y-1">
                        {['info', 'warning', 'high', 'critical'].map((severity) => (
                          <label key={severity} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={reportConfig.filters.severity.includes(severity)}
                              onChange={(e) => {
                                const severityLevels = e.target.checked
                                  ? [...reportConfig.filters.severity, severity]
                                  : reportConfig.filters.severity.filter(s => s !== severity);
                                setReportConfig(prev => ({
                                  ...prev,
                                  filters: { ...prev.filters, severity: severityLevels }
                                }));
                              }}
                              className="rounded"
                            />
                            <span className="text-sm capitalize">{severity}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Users</Label>
                      <Input
                        placeholder="Enter user IDs (comma-separated)"
                        value={reportConfig.filters.users.join(', ')}
                        onChange={(e) => {
                          const users = e.target.value.split(',').map(u => u.trim()).filter(u => u);
                          setReportConfig(prev => ({
                            ...prev,
                            filters: { ...prev.filters, users }
                          }));
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={generateReport} disabled={isGenerating || !reportConfig.name}>
                  <Download className="h-4 w-4 mr-2" />
                  {isGenerating ? 'Generating...' : 'Generate Report'}
                </Button>
                <Button variant="outline" onClick={scheduleReport} disabled={!reportConfig.name}>
                  <Clock className="h-4 w-4 mr-2" />
                  Schedule Report
                </Button>
                <Button variant="outline">
                  <Share className="h-4 w-4 mr-2" />
                  Save Template
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scheduled Reports */}
        <TabsContent value="scheduled" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Reports</CardTitle>
              <CardDescription>
                Manage automated report generation and delivery
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scheduledReports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium">{report.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {report.frequency} • Next run: {report.nextRun.toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={report.status === 'active' ? 'default' : 'secondary'}>
                            {report.status}
                          </Badge>
                          <Badge variant="outline">
                            {report.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm text-muted-foreground">
                        {report.recipients.length} recipient{report.recipients.length !== 1 ? 's' : ''}
                      </div>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        <Mail className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Button>
                  <Clock className="h-4 w-4 mr-2" />
                  Create Scheduled Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AuditReports;