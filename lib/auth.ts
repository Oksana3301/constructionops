/**
 * Authentication and Authorization System
 * Implementasi RBAC (Role-Based Access Control) sesuai Project Rules
 */

import { type Role, type UserSession, CONSTRUCTION_PERMISSIONS } from "./types";

/**
 * Permission Checker
 * Mengecek apakah user memiliki permission tertentu
 */
export function hasPermission(
  userSession: UserSession | null,
  permission: string
): boolean {
  if (!userSession) return false;
  
  // Super admin memiliki akses penuh
  if (userSession.permissions.includes('*')) return true;
  
  // Cek permission spesifik
  return userSession.permissions.includes(permission);
}

/**
 * Role Permission Mapper
 * Mengkonversi role menjadi daftar permissions
 */
export function getRolePermissions(role: Role): string[] {
  return [...(CONSTRUCTION_PERMISSIONS[role.toUpperCase() as keyof typeof CONSTRUCTION_PERMISSIONS] || [])];
}

/**
 * User Session Builder
 * Membuat user session dengan permissions berdasarkan role
 */
export function buildUserSession(
  user: {
    id: string;
    email: string;
    full_name: string;
    avatar_url?: string;
    created_at: string;
    updated_at: string;
  },
  groups: Array<{
    group_id: string;
    user_id: string;
    role: Role;
    consent: boolean;
    joined_at: string;
  }>
): UserSession {
  // Kumpulkan semua permissions dari semua groups
  const allPermissions = new Set<string>();
  
  groups.forEach(group => {
    const rolePermissions = getRolePermissions(group.role);
    rolePermissions.forEach(permission => allPermissions.add(permission));
  });
  
  return {
    user,
    groups,
    permissions: Array.from(allPermissions)
  };
}

/**
 * Route Protection
 * Mengecek apakah user bisa mengakses route tertentu
 */
export function canAccessRoute(
  userSession: UserSession | null,
  route: string
): boolean {
  if (!userSession) return false;
  
  // Mapping route ke permission yang diperlukan
  const routePermissions: Record<string, string[]> = {
    '/dashboard': ['dashboard:read'],
    '/progress': ['progress:read'],
    '/rfi': ['rfi:read'],
    '/materials': ['materials:read'],
    '/qc': ['qc:read'],
    '/leaderboard': ['dashboard:read'],
    '/settings': ['settings:read'],
    '/audit': ['audit:read'],
  };
  
  const requiredPermissions = routePermissions[route];
  if (!requiredPermissions) return true; // Route tidak memerlukan permission khusus
  
  // User harus memiliki minimal satu permission yang diperlukan
  return requiredPermissions.some(permission => 
    hasPermission(userSession, permission)
  );
}

/**
 * Action Permission Checker
 * Mengecek permission untuk action spesifik
 */
export function canPerformAction(
  userSession: UserSession | null,
  action: string,
  context?: {
    group_id?: string;
    user_id?: string;
    [key: string]: any;
  }
): boolean {
  if (!userSession) return false;
  
  // Cek permission dasar
  if (!hasPermission(userSession, action)) return false;
  
  // Cek context-specific permissions
  if (context) {
    // User hanya bisa edit data dari group yang dia ikuti
    if (context.group_id) {
      const userGroups = userSession.groups.map(g => g.group_id);
      if (!userGroups.includes(context.group_id)) return false;
    }
    
    // User hanya bisa edit data yang dia buat (kecuali admin/exec)
    if (context.user_id && context.user_id !== userSession.user.id) {
      const isAdmin = hasPermission(userSession, '*') || 
                     hasPermission(userSession, 'admin:*');
      if (!isAdmin) return false;
    }
  }
  
  return true;
}

/**
 * Mock Authentication Functions
 * Untuk demo purposes - dalam implementasi nyata akan menggunakan NextAuth.js atau Clerk
 */

// Mock user database
const mockUsers = [
  {
    id: "user-1",
    email: "admin@constructionops.com",
    full_name: "Admin User",
    avatar_url: "/avatars/admin.jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "user-2",
    email: "pm@constructionops.com",
    full_name: "Project Manager",
    avatar_url: "/avatars/pm.jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "user-3",
    email: "mandor@constructionops.com",
    full_name: "Ahmad Mandor",
    avatar_url: "/avatars/mandor.jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

// Mock group memberships
const mockGroupMemberships = [
  {
    group_id: "group-1",
    user_id: "user-1",
    role: "exec" as Role,
    consent: true,
    joined_at: new Date().toISOString(),
  },
  {
    group_id: "group-1",
    user_id: "user-2",
    role: "pm" as Role,
    consent: true,
    joined_at: new Date().toISOString(),
  },
  {
    group_id: "group-1",
    user_id: "user-3",
    role: "mandor" as Role,
    consent: true,
    joined_at: new Date().toISOString(),
  }
];

/**
 * Mock Authentication Functions
 * Dalam implementasi nyata, ini akan terhubung dengan provider authentication
 */
export async function signIn(email: string, password: string): Promise<{
  success: boolean;
  user?: UserSession;
  error?: string;
}> {
  // Simulasi delay network
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Cari user berdasarkan email
  const user = mockUsers.find(u => u.email === email);
  if (!user) return { success: false, error: 'User not found' };
  
  // Dalam implementasi nyata, verify password hash
  if (password !== "password123") return { success: false, error: 'Invalid password' };
  
  // Ambil group memberships
  const groups = mockGroupMemberships.filter(gm => gm.user_id === user.id);
  
  // Build user session
  const userSession = buildUserSession(user, groups);
  return { success: true, user: userSession };
}

export async function signOut(): Promise<void> {
  // Clear session storage, cookies, etc.
  // Dalam implementasi nyata, ini akan clear authentication state
  await new Promise(resolve => setTimeout(resolve, 500));
}

export function getCurrentUserSession(): UserSession | null {
  // Dalam implementasi nyata, ini akan mengambil dari session/token
  // Mock: return admin user untuk demo
  const adminUser = mockUsers[0];
  const adminGroups = mockGroupMemberships.filter(gm => gm.user_id === adminUser.id);
  
  return buildUserSession(adminUser, adminGroups);
}

/**
 * Permission Constants untuk UI Components
 */
export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_READ: 'dashboard:read',
  
  // Progress
  PROGRESS_READ: 'progress:read',
  PROGRESS_SUBMIT: 'progress:submit',
  PROGRESS_ACK: 'progress:ack',
  
  // RFI
  RFI_READ: 'rfi:read',
  RFI_CREATE: 'rfi:create',
  RFI_RESOLVE: 'rfi:resolve',
  
  // Materials
  MATERIALS_READ: 'materials:read',
  MATERIALS_REQUEST: 'materials:request',
  MATERIALS_APPROVE: 'materials:approve',
  MATERIALS_DELIVER: 'materials:deliver',
  
  // QC
  QC_READ: 'qc:read',
  QC_SUBMIT: 'qc:submit',
  QC_REVIEW: 'qc:review',
  
  // Settings
  SETTINGS_READ: 'settings:read',
  SETTINGS_WRITE: 'settings:write',
  
  // Audit
  AUDIT_READ: 'audit:read',
  
  // Admin
  ADMIN_ALL: '*',
} as const;

/**
 * Route Protection Utility
 * Mengecek apakah user bisa mengakses komponen tertentu
 */
export function checkComponentAccess(
  userSession: UserSession | null,
  requiredPermissions: string[] = []
): { canAccess: boolean; reason?: string } {
  if (!userSession) {
    return { canAccess: false, reason: 'Authentication required' };
  }
  
  if (requiredPermissions.length === 0) {
    return { canAccess: true };
  }
  
  const hasRequiredPermissions = requiredPermissions.some(permission => 
    hasPermission(userSession, permission)
  );
  
  if (!hasRequiredPermissions) {
    return { canAccess: false, reason: 'Insufficient permissions' };
  }
  
  return { canAccess: true };
}