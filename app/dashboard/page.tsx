"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  CheckCircle,
  Package,
  MessageSquare,
  Users,
  Calendar,
  BarChart3,
} from "lucide-react";
import { type DashboardKpi } from "@/lib/types";

// Mock data untuk demo - dalam implementasi nyata akan dari API
const mockKpiData: DashboardKpi = {
  on_time_trend: [85, 88, 92, 89, 94, 91, 96], // 7 hari terakhir
  rfi_median_hours: 4.2,
  rfi_p95_hours: 18.5,
  material_lead_time: 2.8,
  noise_ratio: 0.15, // 15% noise
  active_rfis: 12,
  pending_acks: 8,
  overdue_materials: 3,
};

const mockRecentActivity = [
  {
    id: "1",
    type: "progress",
    message: "Progress 95% submitted for Block A - Foundation",
    user: "Ahmad Mandor",
    time: "2 menit lalu",
    status: "pending"
  },
  {
    id: "2",
    type: "rfi",
    message: "RFI resolved: Concrete mix specification",
    user: "Sarah PM",
    time: "15 menit lalu",
    status: "resolved"
  },
  {
    id: "3",
    type: "material",
    message: "Material request approved: Steel bars 500kg",
    user: "Budi Logistik",
    time: "1 jam lalu",
    status: "approved"
  },
  {
    id: "4",
    type: "qc",
    message: "QC inspection passed for Block B - Structure",
    user: "Lisa QC",
    time: "2 jam lalu",
    status: "passed"
  }
];

/**
 * KPI Card Component
 * Menampilkan metrik utama dengan trend indicator
 */
interface KpiCardProps {
  title: string;
  value: string | number;
  description: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon: React.ReactNode;
  variant?: "default" | "success" | "warning" | "destructive";
}

function KpiCard({ title, value, description, trend, trendValue, icon, variant = "default" }: KpiCardProps) {
  const getTrendIcon = () => {
    if (trend === "up") return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend === "down") return <TrendingDown className="h-4 w-4 text-red-500" />;
    return null;
  };

  const getVariantStyles = () => {
    switch (variant) {
      case "success":
        return "border-green-200 bg-green-50";
      case "warning":
        return "border-yellow-200 bg-yellow-50";
      case "destructive":
        return "border-red-200 bg-red-50";
      default:
        return "";
    }
  };

  return (
    <Card className={getVariantStyles()}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <span>{description}</span>
          {trend && trendValue && (
            <div className="flex items-center space-x-1">
              {getTrendIcon()}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Simple Line Chart Component
 * Menampilkan trend chart sederhana untuk on-time performance
 */
function SimpleLineChart({ data, title }: { data: number[]; title: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-32 flex items-end space-x-1">
          {data.map((value, index) => {
            const height = ((value - min) / range) * 100;
            return (
              <div
                key={index}
                className="flex-1 bg-primary rounded-t"
                style={{ height: `${Math.max(height, 10)}%` }}
                title={`Day ${index + 1}: ${value}%`}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>7 hari lalu</span>
          <span>Hari ini</span>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Recent Activity Component
 * Menampilkan aktivitas terbaru di sistem
 */
function RecentActivity() {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "progress":
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case "rfi":
        return <MessageSquare className="h-4 w-4 text-orange-500" />;
      case "material":
        return <Package className="h-4 w-4 text-green-500" />;
      case "qc":
        return <CheckCircle className="h-4 w-4 text-purple-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline">Pending</Badge>;
      case "resolved":
        return <Badge variant="default">Resolved</Badge>;
      case "approved":
        return <Badge variant="secondary">Approved</Badge>;
      case "passed":
        return <Badge variant="default">Passed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aktivitas Terbaru</CardTitle>
        <CardDescription>
          Update terbaru dari seluruh proyek
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockRecentActivity.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className="mt-1">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{activity.message}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {activity.user} • {activity.time}
                  </span>
                  {getStatusBadge(activity.status)}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full mt-4">
          Lihat Semua Aktivitas
        </Button>
      </CardContent>
    </Card>
  );
}

/**
 * Dashboard Page Component
 * Halaman utama dashboard dengan executive overview
 */
export default function DashboardPage() {
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [timeRange, setTimeRange] = useState("7d");
  const [kpiData, setKpiData] = useState<DashboardKpi>(mockKpiData);

  // Simulasi loading data berdasarkan filter
  useEffect(() => {
    // Dalam implementasi nyata, fetch data dari API berdasarkan selectedGroup dan timeRange
    console.log("Fetching data for group:", selectedGroup, "timeRange:", timeRange);
  }, [selectedGroup, timeRange]);

  // Hitung current on-time percentage
  const currentOnTimePercentage = kpiData.on_time_trend[kpiData.on_time_trend.length - 1];
  const previousOnTimePercentage = kpiData.on_time_trend[kpiData.on_time_trend.length - 2];
  const onTimeTrend = currentOnTimePercentage > previousOnTimePercentage ? "up" : "down";
  const onTimeTrendValue = `${Math.abs(currentOnTimePercentage - previousOnTimePercentage).toFixed(1)}%`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Executive overview dan monitoring real-time proyek konstruksi
          </p>
        </div>
        
        {/* Filters */}
        <div className="flex items-center space-x-2">
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Pilih Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Group</SelectItem>
              <SelectItem value="jakarta-a">Jakarta Block A</SelectItem>
              <SelectItem value="jakarta-b">Jakarta Block B</SelectItem>
              <SelectItem value="bandung-c">Bandung Block C</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Periode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Hari</SelectItem>
              <SelectItem value="30d">30 Hari</SelectItem>
              <SelectItem value="90d">90 Hari</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="On-Time Performance"
          value={`${currentOnTimePercentage}%`}
          description="Progress submissions on-time"
          trend={onTimeTrend}
          trendValue={onTimeTrendValue}
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
          variant={currentOnTimePercentage >= 90 ? "success" : currentOnTimePercentage >= 80 ? "warning" : "destructive"}
        />
        
        <KpiCard
          title="RFI Resolution Time"
          value={`${kpiData.rfi_median_hours}h`}
          description={`Median: ${kpiData.rfi_median_hours}h, P95: ${kpiData.rfi_p95_hours}h`}
          icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />}
          variant={kpiData.rfi_median_hours <= 4 ? "success" : kpiData.rfi_median_hours <= 8 ? "warning" : "destructive"}
        />
        
        <KpiCard
          title="Material Lead Time"
          value={`${kpiData.material_lead_time} hari`}
          description="Average delivery time"
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
          variant={kpiData.material_lead_time <= 3 ? "success" : "warning"}
        />
        
        <KpiCard
          title="Noise Ratio"
          value={`${(kpiData.noise_ratio * 100).toFixed(1)}%`}
          description="Non-format messages"
          icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
          variant={kpiData.noise_ratio <= 0.1 ? "success" : kpiData.noise_ratio <= 0.2 ? "warning" : "destructive"}
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* On-Time Trend Chart */}
        <SimpleLineChart 
          data={kpiData.on_time_trend} 
          title="On-Time Performance Trend (7 Hari)" 
        />
        
        {/* Action Items */}
        <Card>
          <CardHeader>
            <CardTitle>Action Items</CardTitle>
            <CardDescription>
              Items yang memerlukan perhatian
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-medium">Overdue Materials</span>
                </div>
                <Badge variant="destructive">{kpiData.overdue_materials}</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">Pending Acks</span>
                </div>
                <Badge variant="outline">{kpiData.pending_acks}</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4 text-orange-500" />
                  <span className="text-sm font-medium">Active RFIs</span>
                </div>
                <Badge variant="outline">{kpiData.active_rfis}</Badge>
              </div>
            </div>
            
            <Button className="w-full mt-4">
              View All Issues
            </Button>
          </CardContent>
        </Card>
        
        {/* Recent Activity */}
        <RecentActivity />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Akses cepat ke fungsi utama sistem
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="justify-start">
              <TrendingUp className="mr-2 h-4 w-4" />
              Submit Progress
            </Button>
            <Button variant="outline" className="justify-start">
              <MessageSquare className="mr-2 h-4 w-4" />
              Create RFI
            </Button>
            <Button variant="outline" className="justify-start">
              <Package className="mr-2 h-4 w-4" />
              Request Material
            </Button>
            <Button variant="outline" className="justify-start">
              <CheckCircle className="mr-2 h-4 w-4" />
              QC Inspection
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}