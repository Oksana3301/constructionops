/**
 * ConstructionOps Hub - Type Definitions
 * Based on Project Rules database schema and business requirements
 */

// RBAC Role Types
export type Role = 'exec' | 'pmo' | 'pm' | 'admin' | 'qc' | 'logistik' | 'mandor' | 'supplier';

// Base Entity Interface
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
  updated_by?: string;
  deleted_at?: string | null;
}

// Groups & Membership
export interface Group extends BaseEntity {
  name: string;
  city?: string;
  block?: string;
}

export interface GroupMember {
  group_id: string;
  user_id: string;
  role: Role;
  consent: boolean;
  joined_at: string;
}

// Progress Tracking
export interface ProgressSubmitted extends BaseEntity {
  group_id: string;
  team_id: string;
  pct: number; // 0-100
  item: string;
  issue?: string;
  photo_count: number;
  geo_ok: boolean;
  ts: string;
}

export interface PmAck {
  progress_id: string;
  ack_by: string;
  ack_minutes?: number;
  remarks?: string;
  ts: string;
}

// Material Management
export type MaterialStatus = 'requested' | 'approved' | 'delivered' | 'blocked';

export interface MaterialRequest extends BaseEntity {
  group_id: string;
  team_id: string;
  item_code: string;
  qty: number;
  block?: string;
  need_date: string;
  status: MaterialStatus;
}

export interface MaterialDelivered {
  request_id: string;
  do_no?: string;
  photo_ok?: boolean;
  delivered_ts?: string;
}

// RFI (Request for Information)
export interface RfiOpened extends BaseEntity {
  group_id: string;
  block?: string;
  issue: string;
  option_a?: string;
  option_b?: string;
  opened_ts: string;
}

export interface RfiResolved {
  rfi_id: string;
  chosen?: 'A' | 'B';
  ttr_hours?: number;
  resolved_ts: string;
}

// Quality Control
export interface QcSubmitted extends BaseEntity {
  group_id: string;
  team_id: string;
  package: string;
  score: number; // 0-10
  photos: number;
  pass: boolean; // Generated: score = 10 and photos >= 2
  ts: string;
}

// Termin (Payment Terms)
export interface TerminOpened extends BaseEntity {
  group_id: string;
  package: string;
  amount: number;
  opened_ts: string;
  approved_ts?: string;
}

// WhatsApp Raw Logs
export interface WaRaw extends BaseEntity {
  group_id?: string;
  from_phone?: string;
  body?: string;
  media_count: number;
  provider?: Record<string, any>;
  received_at: string;
}

// KPI & Analytics
export interface KpiDaily {
  date: string;
  group_id: string;
  on_time_count: number;
  total_submissions: number;
  on_time_percentage: number;
  avg_ack_minutes: number;
  rfi_opened_count: number;
  rfi_resolved_count: number;
  material_requests: number;
  qc_pass_rate: number;
}

export interface KpiWeekly {
  week_start: string;
  group_id: string;
  weekly_on_time_rate: number;
  avg_rfi_resolution_hours: number;
  material_delivery_rate: number;
  noise_ratio: number; // non-format messages / total messages
}

// Dashboard Components
export interface DashboardKpi {
  on_time_trend: number[];
  rfi_median_hours: number;
  rfi_p95_hours: number;
  material_lead_time: number;
  noise_ratio: number;
  active_rfis: number;
  pending_acks: number;
  overdue_materials: number;
}

// User & Authentication
export interface User extends BaseEntity {
  email: string;
  phone?: string;
  full_name: string;
  avatar_url?: string;
  last_login?: string;
}

export interface UserSession {
  user: User;
  groups: GroupMember[];
  permissions: string[];
}

// Form Types
export interface ProgressFormData {
  team_id: string;
  pct: number;
  item: string;
  issue?: string;
  photos: File[];
}

export interface MaterialRequestFormData {
  team_id: string;
  item_code: string;
  qty: number;
  block?: string;
  need_date: string;
}

export interface RfiFormData {
  block?: string;
  issue: string;
  option_a?: string;
  option_b?: string;
}

export interface QcFormData {
  team_id: string;
  package: string;
  score: number;
  photos: File[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

// Filter & Search Types
export interface ProgressFilters {
  group_id?: string;
  team_id?: string;
  date_from?: string;
  date_to?: string;
  status?: 'pending_ack' | 'acknowledged' | 'all';
}

export interface MaterialFilters {
  group_id?: string;
  team_id?: string;
  status?: MaterialStatus;
  item_code?: string;
  date_from?: string;
  date_to?: string;
}

export interface RfiFilters {
  group_id?: string;
  status?: 'open' | 'resolved' | 'overdue';
  date_from?: string;
  date_to?: string;
}

// Permission Constants
export const PERMISSIONS = {
  OWNER: ['*'], // Full access
  MANAGER: [
    'residents:read', 'residents:write',
    'rooms:read', 'rooms:write', 
    'leases:read', 'leases:write',
    'maintenance:read', 'maintenance:write',
    'reports:financial:read'
  ],
  STAFF: [
    'residents:read',
    'visitors:read', 'visitors:write',
    'packages:read', 'packages:write', 
    'maintenance:read', 'maintenance:create'
  ]
} as const;

// Construction-specific permissions
export const CONSTRUCTION_PERMISSIONS = {
  EXEC: ['*'], // Full access
  PMO: [
    'dashboard:read', 'progress:read', 'progress:write',
    'rfi:read', 'rfi:write', 'materials:read', 'materials:write',
    'qc:read', 'qc:write', 'reports:read', 'audit:read'
  ],
  PM: [
    'dashboard:read', 'progress:read', 'progress:ack',
    'rfi:read', 'rfi:resolve', 'materials:read', 'materials:approve',
    'qc:read', 'reports:read'
  ],
  ADMIN: [
    'settings:read', 'settings:write', 'groups:manage',
    'users:manage', 'audit:read', 'export:all'
  ],
  QC: [
    'qc:read', 'qc:write', 'qc:submit',
    'progress:read', 'reports:qc'
  ],
  LOGISTIK: [
    'materials:read', 'materials:write', 'materials:deliver',
    'progress:read'
  ],
  MANDOR: [
    'progress:read', 'progress:submit',
    'materials:request', 'rfi:create'
  ],
  SUPPLIER: [
    'materials:read', 'materials:deliver'
  ]
} as const;

// Navigation Items
export interface NavItem {
  title: string;
  href: string;
  icon: string;
  badge?: number;
  permissions?: string[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: 'LayoutDashboard',
    permissions: ['dashboard:read']
  },
  {
    title: 'Progress',
    href: '/progress', 
    icon: 'TrendingUp',
    permissions: ['progress:read']
  },
  {
    title: 'RFI',
    href: '/rfi',
    icon: 'MessageSquare',
    permissions: ['rfi:read']
  },
  {
    title: 'Materials',
    href: '/materials',
    icon: 'Package',
    permissions: ['materials:read']
  },
  {
    title: 'QC',
    href: '/qc',
    icon: 'CheckCircle',
    permissions: ['qc:read']
  },
  {
    title: 'Leaderboard',
    href: '/leaderboard',
    icon: 'Trophy',
    permissions: ['dashboard:read']
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: 'Settings',
    permissions: ['settings:read']
  },
  {
    title: 'Audit',
    href: '/audit',
    icon: 'FileText',
    permissions: ['audit:read']
  }
];