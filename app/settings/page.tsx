'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Shield, Package, Settings as SettingsIcon, Plus, Edit, Trash2, Save, X } from 'lucide-react';

// Types
interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  permissions: string[];
  createdAt: Date;
  isActive: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  level: number;
  isSystemRole: boolean;
  userCount: number;
  createdAt: Date;
}

interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}

interface ItemCatalog {
  id: string;
  name: string;
  category: string;
  unit: string;
  standardPrice: number;
  supplier: string;
  specifications: string;
  isActive: boolean;
  createdAt: Date;
}

interface SystemSettings {
  siteName: string;
  timezone: string;
  dateFormat: string;
  currency: string;
  language: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  autoBackup: boolean;
  backupFrequency: string;
  maxFileSize: number;
  allowedFileTypes: string[];
}

// Mock Data
const mockGroups: Group[] = [
  {
    id: '1',
    name: 'Engineering Team',
    description: 'All engineering staff and contractors',
    memberCount: 12,
    permissions: ['projects:read', 'projects:write', 'rfi:create', 'materials:read'],
    createdAt: new Date('2024-01-01'),
    isActive: true
  },
  {
    id: '2',
    name: 'Quality Control',
    description: 'QC inspectors and supervisors',
    memberCount: 5,
    permissions: ['qc:read', 'qc:write', 'qc:approve', 'reports:read'],
    createdAt: new Date('2024-01-02'),
    isActive: true
  },
  {
    id: '3',
    name: 'Materials Management',
    description: 'Materials procurement and logistics team',
    memberCount: 8,
    permissions: ['materials:read', 'materials:write', 'suppliers:manage', 'inventory:manage'],
    createdAt: new Date('2024-01-03'),
    isActive: true
  }
];

const mockRoles: Role[] = [
  {
    id: '1',
    name: 'Project Manager',
    description: 'Full project oversight and management',
    permissions: [
      { id: '1', name: 'Project Management', resource: 'projects', action: '*', description: 'Full project access' },
      { id: '2', name: 'Team Management', resource: 'users', action: 'manage', description: 'Manage team members' },
      { id: '3', name: 'Reports Access', resource: 'reports', action: 'read', description: 'View all reports' }
    ],
    level: 5,
    isSystemRole: true,
    userCount: 3,
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    name: 'Site Engineer',
    description: 'On-site engineering and technical oversight',
    permissions: [
      { id: '4', name: 'RFI Management', resource: 'rfi', action: '*', description: 'Create and manage RFIs' },
      { id: '5', name: 'Progress Tracking', resource: 'progress', action: 'write', description: 'Update project progress' },
      { id: '6', name: 'QC Review', resource: 'qc', action: 'read', description: 'Review QC reports' }
    ],
    level: 3,
    isSystemRole: false,
    userCount: 8,
    createdAt: new Date('2024-01-02')
  },
  {
    id: '3',
    name: 'QC Inspector',
    description: 'Quality control and inspection duties',
    permissions: [
      { id: '7', name: 'QC Management', resource: 'qc', action: '*', description: 'Full QC access' },
      { id: '8', name: 'Materials Inspection', resource: 'materials', action: 'inspect', description: 'Inspect materials' }
    ],
    level: 2,
    isSystemRole: false,
    userCount: 5,
    createdAt: new Date('2024-01-03')
  }
];

const mockCatalog: ItemCatalog[] = [
  {
    id: '1',
    name: 'Portland Cement Type I',
    category: 'Cement & Concrete',
    unit: 'bag (50kg)',
    standardPrice: 75000,
    supplier: 'PT Semen Indonesia',
    specifications: 'ASTM C150 Type I, 50kg bags, minimum compressive strength 28 MPa',
    isActive: true,
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    name: 'Steel Rebar D16',
    category: 'Steel & Metal',
    unit: 'meter',
    standardPrice: 25000,
    supplier: 'PT Krakatau Steel',
    specifications: 'Deformed bar diameter 16mm, Grade 400, SNI 2052:2017',
    isActive: true,
    createdAt: new Date('2024-01-02')
  },
  {
    id: '3',
    name: 'Ready Mix Concrete K300',
    category: 'Cement & Concrete',
    unit: 'cubic meter',
    standardPrice: 850000,
    supplier: 'PT Holcim Indonesia',
    specifications: 'K300 grade, slump 12±2cm, maximum aggregate size 20mm',
    isActive: true,
    createdAt: new Date('2024-01-03')
  }
];

const mockSystemSettings: SystemSettings = {
  siteName: 'Construction Management Tools',
  timezone: 'Asia/Jakarta',
  dateFormat: 'DD/MM/YYYY',
  currency: 'IDR',
  language: 'id-ID',
  emailNotifications: true,
  smsNotifications: false,
  autoBackup: true,
  backupFrequency: 'daily',
  maxFileSize: 10,
  allowedFileTypes: ['pdf', 'jpg', 'png', 'doc', 'docx', 'xls', 'xlsx']
};

function GroupManagement() {
  const [groups, setGroups] = useState<Group[]>(mockGroups);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const handleSave = () => {
    if (editingGroup) {
      setGroups(groups.map(g => g.id === editingGroup.id ? {
        ...g,
        name: formData.name,
        description: formData.description,
        permissions: formData.permissions
      } : g));
    } else {
      const newGroup: Group = {
        id: Date.now().toString(),
        name: formData.name,
        description: formData.description,
        memberCount: 0,
        permissions: formData.permissions,
        createdAt: new Date(),
        isActive: true
      };
      setGroups([...groups, newGroup]);
    }
    setIsDialogOpen(false);
    setEditingGroup(null);
    setFormData({ name: '', description: '', permissions: [] });
  };

  const handleEdit = (group: Group) => {
    setEditingGroup(group);
    setFormData({
      name: group.name,
      description: group.description,
      permissions: group.permissions
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (groupId: string) => {
    setGroups(groups.filter(g => g.id !== groupId));
  };

  const toggleGroupStatus = (groupId: string) => {
    setGroups(groups.map(g => g.id === groupId ? { ...g, isActive: !g.isActive } : g));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Group Management</h2>
          <p className="text-muted-foreground">Manage user groups and their permissions</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingGroup(null);
              setFormData({ name: '', description: '', permissions: [] });
            }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Group
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingGroup ? 'Edit Group' : 'Add New Group'}</DialogTitle>
              <DialogDescription>
                {editingGroup ? 'Update group information' : 'Create a new user group'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="text-sm font-medium">Group Name</label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter group name"
                />
              </div>
              <div>
                <label htmlFor="description" className="text-sm font-medium">Description</label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter group description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {groups.map((group) => (
          <Card key={group.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-lg font-semibold">{group.name}</h3>
                    <Badge variant={group.isActive ? 'default' : 'secondary'}>
                      {group.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mt-1">{group.description}</p>
                  <div className="flex items-center space-x-4 mt-3 text-sm text-muted-foreground">
                    <span>{group.memberCount} members</span>
                    <span>{group.permissions.length} permissions</span>
                    <span>Created {group.createdAt.toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={group.isActive}
                    onChange={() => toggleGroupStatus(group.id)}
                    className="rounded"
                  />
                  <Button variant="outline" size="sm" onClick={() => handleEdit(group)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(group.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function RoleManagement() {
  const [roles, setRoles] = useState<Role[]>(mockRoles);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setIsDialogOpen(true);
  };

  const handleDelete = (roleId: string) => {
    setRoles(roles.filter(r => r.id !== roleId));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Role Management</h2>
          <p className="text-muted-foreground">Define roles and their permissions</p>
        </div>
        <Button onClick={() => {
          setEditingRole(null);
          setIsDialogOpen(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Role
        </Button>
      </div>

      <div className="grid gap-4">
        {roles.map((role) => (
          <Card key={role.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-lg font-semibold">{role.name}</h3>
                    <Badge variant={role.isSystemRole ? 'default' : 'secondary'}>
                      {role.isSystemRole ? 'System Role' : 'Custom Role'}
                    </Badge>
                    <Badge variant="outline">Level {role.level}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-1">{role.description}</p>
                  <div className="flex items-center space-x-4 mt-3 text-sm text-muted-foreground">
                    <span>{role.userCount} users</span>
                    <span>{role.permissions.length} permissions</span>
                    <span>Created {role.createdAt.toLocaleDateString('id-ID')}</span>
                  </div>
                  <div className="mt-3">
                    <div className="text-sm font-medium mb-2">Permissions:</div>
                    <div className="flex flex-wrap gap-2">
                      {role.permissions.slice(0, 3).map((permission) => (
                        <Badge key={permission.id} variant="outline" className="text-xs">
                          {permission.name}
                        </Badge>
                      ))}
                      {role.permissions.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{role.permissions.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(role)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  {!role.isSystemRole && (
                    <Button variant="outline" size="sm" onClick={() => handleDelete(role.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ItemCatalogManagement() {
  const [catalog, setCatalog] = useState<ItemCatalog[]>(mockCatalog);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemCatalog | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    unit: '',
    standardPrice: 0,
    supplier: '',
    specifications: ''
  });

  const categories = ['Cement & Concrete', 'Steel & Metal', 'Electrical', 'Plumbing', 'Tools & Equipment', 'Safety Equipment'];
  const units = ['piece', 'meter', 'square meter', 'cubic meter', 'kilogram', 'bag', 'roll', 'set'];

  const handleSave = () => {
    if (editingItem) {
      setCatalog(catalog.map(item => item.id === editingItem.id ? {
        ...item,
        ...formData
      } : item));
    } else {
      const newItem: ItemCatalog = {
        id: Date.now().toString(),
        ...formData,
        isActive: true,
        createdAt: new Date()
      };
      setCatalog([...catalog, newItem]);
    }
    setIsDialogOpen(false);
    setEditingItem(null);
    setFormData({ name: '', category: '', unit: '', standardPrice: 0, supplier: '', specifications: '' });
  };

  const handleEdit = (item: ItemCatalog) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      unit: item.unit,
      standardPrice: item.standardPrice,
      supplier: item.supplier,
      specifications: item.specifications
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (itemId: string) => {
    setCatalog(catalog.filter(item => item.id !== itemId));
  };

  const toggleItemStatus = (itemId: string) => {
    setCatalog(catalog.map(item => item.id === itemId ? { ...item, isActive: !item.isActive } : item));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Item Catalog</h2>
          <p className="text-muted-foreground">Manage construction materials and equipment catalog</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingItem(null);
              setFormData({ name: '', category: '', unit: '', standardPrice: 0, supplier: '', specifications: '' });
            }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
              <DialogDescription>
                {editingItem ? 'Update item information' : 'Add a new item to the catalog'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="text-sm font-medium">Item Name</label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter item name"
                />
              </div>
              <div>
                <label htmlFor="category" className="text-sm font-medium">Category</label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="unit" className="text-sm font-medium">Unit</label>
                <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((unit) => (
                      <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="price" className="text-sm font-medium">Standard Price (IDR)</label>
                <Input
                  id="price"
                  type="number"
                  value={formData.standardPrice}
                  onChange={(e) => setFormData({ ...formData, standardPrice: Number(e.target.value) })}
                  placeholder="Enter standard price"
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="supplier" className="text-sm font-medium">Supplier</label>
                <Input
                  id="supplier"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Enter supplier name"
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="specifications" className="text-sm font-medium">Specifications</label>
                <Textarea
                  id="specifications"
                  value={formData.specifications}
                  onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
                  placeholder="Enter item specifications"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Standard Price</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {catalog.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell>Rp {new Intl.NumberFormat('id-ID').format(item.standardPrice)}</TableCell>
                  <TableCell>{item.supplier}</TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? 'default' : 'secondary'}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={item.isActive}
                        onChange={() => toggleItemStatus(item.id)}
                        className="rounded"
                      />
                      <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function SystemSettings() {
  const [settings, setSettings] = useState<SystemSettings>(mockSystemSettings);
  const [hasChanges, setHasChanges] = useState(false);

  const handleSettingChange = (key: keyof SystemSettings, value: any) => {
    setSettings({ ...settings, [key]: value });
    setHasChanges(true);
  };

  const handleSave = () => {
    // Here you would typically save to backend
    console.log('Saving settings:', settings);
    setHasChanges(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">System Settings</h2>
          <p className="text-muted-foreground">Configure system-wide settings and preferences</p>
        </div>
        {hasChanges && (
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        )}
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Basic system configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="siteName" className="text-sm font-medium">Site Name</label>
                <Input
                  id="siteName"
                  value={settings.siteName}
                  onChange={(e) => handleSettingChange('siteName', e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="timezone" className="text-sm font-medium">Timezone</label>
                <Select value={settings.timezone} onValueChange={(value) => handleSettingChange('timezone', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Jakarta">Asia/Jakarta (WIB)</SelectItem>
                    <SelectItem value="Asia/Makassar">Asia/Makassar (WITA)</SelectItem>
                    <SelectItem value="Asia/Jayapura">Asia/Jayapura (WIT)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="dateFormat" className="text-sm font-medium">Date Format</label>
                <Select value={settings.dateFormat} onValueChange={(value) => handleSettingChange('dateFormat', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="currency" className="text-sm font-medium">Currency</label>
                <Select value={settings.currency} onValueChange={(value) => handleSettingChange('currency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IDR">Indonesian Rupiah (IDR)</SelectItem>
                    <SelectItem value="USD">US Dollar (USD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Configure notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="emailNotifications" className="text-sm font-medium">Email Notifications</label>
                <p className="text-sm text-muted-foreground">Receive notifications via email</p>
              </div>
              <input
                type="checkbox"
                id="emailNotifications"
                checked={settings.emailNotifications}
                onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                className="rounded"
              />
            </div>
            <hr className="my-4" />
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="smsNotifications" className="text-sm font-medium">SMS Notifications</label>
                <p className="text-sm text-muted-foreground">Receive notifications via SMS</p>
              </div>
              <input
                type="checkbox"
                id="smsNotifications"
                checked={settings.smsNotifications}
                onChange={(e) => handleSettingChange('smsNotifications', e.target.checked)}
                className="rounded"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Backup & Storage</CardTitle>
            <CardDescription>Configure backup and file storage settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="autoBackup" className="text-sm font-medium">Automatic Backup</label>
                <p className="text-sm text-muted-foreground">Enable automatic system backups</p>
              </div>
              <input
                type="checkbox"
                id="autoBackup"
                checked={settings.autoBackup}
                onChange={(e) => handleSettingChange('autoBackup', e.target.checked)}
                className="rounded"
              />
            </div>
            {settings.autoBackup && (
              <div>
                <label htmlFor="backupFrequency" className="text-sm font-medium">Backup Frequency</label>
                <Select value={settings.backupFrequency} onValueChange={(value) => handleSettingChange('backupFrequency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <hr className="my-4" />
            <div>
              <label htmlFor="maxFileSize" className="text-sm font-medium">Maximum File Size (MB)</label>
              <Input
                id="maxFileSize"
                type="number"
                value={settings.maxFileSize}
                onChange={(e) => handleSettingChange('maxFileSize', Number(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage system configuration, user roles, and application settings
        </p>
      </div>

      <Tabs defaultValue="groups" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="groups" className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Groups</span>
          </TabsTrigger>
          <TabsTrigger value="roles" className="flex items-center space-x-2">
            <Shield className="h-4 w-4" />
            <span>Roles</span>
          </TabsTrigger>
          <TabsTrigger value="catalog" className="flex items-center space-x-2">
            <Package className="h-4 w-4" />
            <span>Item Catalog</span>
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center space-x-2">
            <SettingsIcon className="h-4 w-4" />
            <span>System</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="groups">
          <GroupManagement />
        </TabsContent>

        <TabsContent value="roles">
          <RoleManagement />
        </TabsContent>

        <TabsContent value="catalog">
          <ItemCatalogManagement />
        </TabsContent>

        <TabsContent value="system">
          <SystemSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}