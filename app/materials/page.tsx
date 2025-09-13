"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Truck, 
  FileText, 
  Eye,
  AlertTriangle,
  Calendar,
  User,
  MapPin
} from "lucide-react";
import { format } from "date-fns";

// Types untuk Materials Management
interface MaterialItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  specification: string;
  supplier?: string;
  unit_price?: number;
  stock_quantity: number;
  minimum_stock: number;
  location: string;
  last_updated: string;
}

interface MaterialRequest {
  id: string;
  request_number: string;
  requested_by: string;
  requested_at: string;
  project_location: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'ordered' | 'delivered' | 'completed';
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  items: MaterialRequestItem[];
  total_amount: number;
  delivery_date?: string;
  delivery_order?: string;
  notes?: string;
}

interface MaterialRequestItem {
  id: string;
  material_id: string;
  material_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
  specification: string;
  urgency_notes?: string;
}

interface DeliveryOrder {
  id: string;
  do_number: string;
  request_id: string;
  supplier: string;
  delivery_date: string;
  received_by?: string;
  received_at?: string;
  status: 'pending' | 'partial' | 'completed' | 'rejected';
  items: DeliveryItem[];
  attachments: string[];
  notes?: string;
}

interface DeliveryItem {
  id: string;
  material_id: string;
  material_name: string;
  ordered_quantity: number;
  delivered_quantity: number;
  unit: string;
  condition: 'good' | 'damaged' | 'incomplete';
  notes?: string;
}

// Mock data untuk Material Items
const mockMaterialItems: MaterialItem[] = [
  {
    id: "mat-001",
    name: "Semen Portland",
    category: "Bahan Baku",
    unit: "Sak",
    specification: "PC 40kg, SNI 15-2049-2004",
    supplier: "PT Semen Indonesia",
    unit_price: 65000,
    stock_quantity: 150,
    minimum_stock: 50,
    location: "Gudang A - Rak 1",
    last_updated: "2024-01-15T10:00:00Z"
  },
  {
    id: "mat-002",
    name: "Besi Beton 12mm",
    category: "Bahan Struktur",
    unit: "Batang",
    specification: "SNI 2052:2017, Panjang 12m",
    supplier: "PT Krakatau Steel",
    unit_price: 85000,
    stock_quantity: 25,
    minimum_stock: 20,
    location: "Yard B - Area 2",
    last_updated: "2024-01-14T15:30:00Z"
  },
  {
    id: "mat-003",
    name: "Keramik Lantai 60x60",
    category: "Finishing",
    unit: "M2",
    specification: "Grade A, Anti Slip, Warna Abu-abu",
    supplier: "PT Roman Ceramics",
    unit_price: 125000,
    stock_quantity: 5,
    minimum_stock: 10,
    location: "Gudang C - Rak 3",
    last_updated: "2024-01-13T09:15:00Z"
  }
];

// Mock data untuk Material Requests
const mockMaterialRequests: MaterialRequest[] = [
  {
    id: "req-001",
    request_number: "MR-2024-001",
    requested_by: "Ahmad Mandor",
    requested_at: "2024-01-15T08:00:00Z",
    project_location: "Lantai 2 - Area A",
    priority: "high",
    status: "submitted",
    items: [
      {
        id: "item-001",
        material_id: "mat-001",
        material_name: "Semen Portland",
        quantity: 20,
        unit: "Sak",
        unit_price: 65000,
        total_price: 1300000,
        specification: "PC 40kg, SNI 15-2049-2004",
        urgency_notes: "Untuk pengecoran kolom hari ini"
      },
      {
        id: "item-002",
        material_id: "mat-002",
        material_name: "Besi Beton 12mm",
        quantity: 15,
        unit: "Batang",
        unit_price: 85000,
        total_price: 1275000,
        specification: "SNI 2052:2017, Panjang 12m"
      }
    ],
    total_amount: 2575000,
    notes: "Material untuk pengecoran kolom struktur lantai 2"
  },
  {
    id: "req-002",
    request_number: "MR-2024-002",
    requested_by: "Budi Tukang",
    requested_at: "2024-01-14T14:30:00Z",
    project_location: "Lantai 1 - Lobby",
    priority: "medium",
    status: "approved",
    approved_by: "Project Manager",
    approved_at: "2024-01-14T16:00:00Z",
    items: [
      {
        id: "item-003",
        material_id: "mat-003",
        material_name: "Keramik Lantai 60x60",
        quantity: 50,
        unit: "M2",
        unit_price: 125000,
        total_price: 6250000,
        specification: "Grade A, Anti Slip, Warna Abu-abu"
      }
    ],
    total_amount: 6250000,
    delivery_date: "2024-01-16T10:00:00Z",
    notes: "Material untuk finishing lantai lobby"
  },
  {
    id: "req-003",
    request_number: "MR-2024-003",
    requested_by: "Sari Interior",
    requested_at: "2024-01-13T10:00:00Z",
    project_location: "Lantai 3 - Ruang Meeting",
    priority: "low",
    status: "delivered",
    approved_by: "Technical Manager",
    approved_at: "2024-01-13T14:00:00Z",
    items: [
      {
        id: "item-004",
        material_id: "mat-001",
        material_name: "Semen Portland",
        quantity: 10,
        unit: "Sak",
        unit_price: 65000,
        total_price: 650000,
        specification: "PC 40kg, SNI 15-2049-2004"
      }
    ],
    total_amount: 650000,
    delivery_date: "2024-01-14T08:00:00Z",
    delivery_order: "DO-2024-001"
  }
];

// Mock data untuk Delivery Orders
const mockDeliveryOrders: DeliveryOrder[] = [
  {
    id: "do-001",
    do_number: "DO-2024-001",
    request_id: "req-003",
    supplier: "PT Semen Indonesia",
    delivery_date: "2024-01-14T08:00:00Z",
    received_by: "Warehouse Staff",
    received_at: "2024-01-14T08:30:00Z",
    status: "completed",
    items: [
      {
        id: "del-001",
        material_id: "mat-001",
        material_name: "Semen Portland",
        ordered_quantity: 10,
        delivered_quantity: 10,
        unit: "Sak",
        condition: "good"
      }
    ],
    attachments: ["/do/do-2024-001.pdf", "/do/do-2024-001-photo.jpg"],
    notes: "Semua material diterima dalam kondisi baik"
  },
  {
    id: "do-002",
    do_number: "DO-2024-002",
    request_id: "req-002",
    supplier: "PT Roman Ceramics",
    delivery_date: "2024-01-16T10:00:00Z",
    status: "pending",
    items: [
      {
        id: "del-002",
        material_id: "mat-003",
        material_name: "Keramik Lantai 60x60",
        ordered_quantity: 50,
        delivered_quantity: 0,
        unit: "M2",
        condition: "good"
      }
    ],
    attachments: [],
    notes: "Menunggu pengiriman dari supplier"
  }
];

function MaterialRequestDialog({ isOpen, onClose, onSubmit }: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: Omit<MaterialRequest, 'id' | 'request_number' | 'requested_at' | 'status' | 'total_amount'>) => void;
}) {
  const [formData, setFormData] = useState({
    requested_by: 'Current User',
    project_location: '',
    priority: 'medium' as MaterialRequest['priority'],
    notes: ''
  });
  const [selectedItems, setSelectedItems] = useState<MaterialRequestItem[]>([]);

  const handleSubmit = () => {
    if (!formData.project_location || selectedItems.length === 0) return;
    
    const totalAmount = selectedItems.reduce((sum, item) => sum + item.total_price, 0);
    
    onSubmit({
      ...formData,
      items: selectedItems
    });
    
    // Reset form
    setFormData({
      requested_by: 'Current User',
      project_location: '',
      priority: 'medium',
      notes: ''
    });
    setSelectedItems([]);
    onClose();
  };

  const addMaterialItem = () => {
    const newItem: MaterialRequestItem = {
      id: `item-${Date.now()}`,
      material_id: '',
      material_name: '',
      quantity: 1,
      unit: '',
      unit_price: 0,
      total_price: 0,
      specification: ''
    };
    setSelectedItems([...selectedItems, newItem]);
  };

  const updateItem = (index: number, field: keyof MaterialRequestItem, value: any) => {
    const updatedItems = [...selectedItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // Recalculate total price
    if (field === 'quantity' || field === 'unit_price') {
      updatedItems[index].total_price = updatedItems[index].quantity * updatedItems[index].unit_price;
    }
    
    setSelectedItems(updatedItems);
  };

  const removeItem = (index: number) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Material Request</DialogTitle>
          <DialogDescription>
            Create a new material request for your project
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Project Location</label>
              <Input
                placeholder="e.g., Lantai 2 - Area A"
                value={formData.project_location}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, project_location: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select value={formData.priority} onValueChange={(value: MaterialRequest['priority']) => setFormData(prev => ({ ...prev, priority: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes</label>
            <Textarea
              placeholder="Additional notes for this request..."
              value={formData.notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
            />
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Material Items</label>
              <Button size="sm" onClick={addMaterialItem}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
            
            {selectedItems.length > 0 && (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Material</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedItems.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Select 
                            value={item.material_id} 
                            onValueChange={(value) => {
                              const material = mockMaterialItems.find(m => m.id === value);
                              if (material) {
                                updateItem(index, 'material_id', value);
                                updateItem(index, 'material_name', material.name);
                                updateItem(index, 'unit', material.unit);
                                updateItem(index, 'unit_price', material.unit_price || 0);
                                updateItem(index, 'specification', material.specification);
                              }
                            }}
                          >
                            <SelectTrigger className="w-48">
                              <SelectValue placeholder="Select material" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockMaterialItems.map((material) => (
                                <SelectItem key={material.id} value={material.id}>
                                  {material.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>Rp {new Intl.NumberFormat('id-ID').format(item.unit_price)}</TableCell>
                        <TableCell>Rp {new Intl.NumberFormat('id-ID').format(item.total_price)}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="destructive" onClick={() => removeItem(index)}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="p-4 border-t bg-muted/50">
                  <div className="flex justify-between items-center font-medium">
                    <span>Total Amount:</span>
                    <span>Rp {new Intl.NumberFormat('id-ID').format(selectedItems.reduce((sum, item) => sum + item.total_price, 0))}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!formData.project_location || selectedItems.length === 0}
            >
              Submit Request
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DeliveryOrderDialog({ deliveryOrder, isOpen, onClose, onReceive }: {
  deliveryOrder: DeliveryOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onReceive: (doId: string, items: DeliveryItem[]) => void;
}) {
  const [receivedItems, setReceivedItems] = useState<DeliveryItem[]>([]);
  const [notes, setNotes] = useState('');

  const handleReceive = () => {
    if (!deliveryOrder) return;
    
    onReceive(deliveryOrder.id, receivedItems);
    setNotes('');
    onClose();
  };

  const updateReceivedItem = (index: number, field: keyof DeliveryItem, value: any) => {
    const updatedItems = [...receivedItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setReceivedItems(updatedItems);
  };

  if (!deliveryOrder) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Receive Delivery Order</DialogTitle>
          <DialogDescription>
            {deliveryOrder.do_number} • {deliveryOrder.supplier}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Delivery Date</label>
              <p className="text-sm text-muted-foreground">
                {format(new Date(deliveryOrder.delivery_date), 'dd MMM yyyy HH:mm')}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Status</label>
              <Badge variant={deliveryOrder.status === 'completed' ? 'default' : 'secondary'}>
                {deliveryOrder.status}
              </Badge>
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium">Items to Receive</label>
            <div className="border rounded-lg mt-2">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Ordered</TableHead>
                    <TableHead>Delivered</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveryOrder.items.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.material_name}</p>
                          <p className="text-xs text-muted-foreground">{item.unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>{item.ordered_quantity}</TableCell>
                      <TableCell>
                        {deliveryOrder.status === 'pending' ? (
                          <Input
                            type="number"
                            placeholder="0"
                            className="w-20"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const updatedItems = [...deliveryOrder.items];
                              updatedItems[index].delivered_quantity = parseInt(e.target.value) || 0;
                              setReceivedItems(updatedItems);
                            }}
                          />
                        ) : (
                          item.delivered_quantity
                        )}
                      </TableCell>
                      <TableCell>
                        {deliveryOrder.status === 'pending' ? (
                          <Select 
                            defaultValue="good"
                            onValueChange={(value: DeliveryItem['condition']) => updateReceivedItem(index, 'condition', value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="good">Good</SelectItem>
                              <SelectItem value="damaged">Damaged</SelectItem>
                              <SelectItem value="incomplete">Incomplete</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant={item.condition === 'good' ? 'default' : 'destructive'}>
                            {item.condition}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {deliveryOrder.status === 'pending' ? (
                          <Input
                            placeholder="Notes..."
                            className="w-32"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateReceivedItem(index, 'notes', e.target.value)}
                          />
                        ) : (
                          item.notes || '-'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          
          {deliveryOrder.attachments.length > 0 && (
            <div>
              <label className="text-sm font-medium">Attachments</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {deliveryOrder.attachments.map((attachment, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    <FileText className="h-3 w-3 mr-1" />
                    {attachment.split('/').pop()}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {deliveryOrder.status === 'pending' && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Receiving Notes</label>
              <Textarea
                placeholder="Add notes about the delivery..."
                value={notes}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              {deliveryOrder.status === 'pending' ? 'Cancel' : 'Close'}
            </Button>
            {deliveryOrder.status === 'pending' && (
              <Button onClick={handleReceive}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Receive Delivery
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function MaterialsPage() {
  const [materialItems, setMaterialItems] = useState(mockMaterialItems);
  const [materialRequests, setMaterialRequests] = useState(mockMaterialRequests);
  const [deliveryOrders, setDeliveryOrders] = useState(mockDeliveryOrders);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState<DeliveryOrder | null>(null);
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('requests');
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: ''
  });

  const handleSubmitRequest = (requestData: Omit<MaterialRequest, 'id' | 'request_number' | 'requested_at' | 'status' | 'total_amount'>) => {
    const newRequest: MaterialRequest = {
      ...requestData,
      id: `req-${Date.now()}`,
      request_number: `MR-2024-${String(materialRequests.length + 1).padStart(3, '0')}`,
      requested_at: new Date().toISOString(),
      status: 'submitted',
      total_amount: requestData.items.reduce((sum, item) => sum + item.total_price, 0)
    };

    setMaterialRequests([newRequest, ...materialRequests]);
  };

  const handleReceiveDelivery = (doId: string, items: DeliveryItem[]) => {
    const updatedDeliveryOrders = deliveryOrders.map(order => {
      if (order.id === doId) {
        return {
          ...order,
          status: 'completed' as const,
          received_by: 'Current User',
          received_at: new Date().toISOString(),
          items: items
        };
      }
      return order;
    });

    setDeliveryOrders(updatedDeliveryOrders);
  };

  const handleViewDeliveryOrder = (deliveryOrder: DeliveryOrder) => {
    setSelectedDeliveryOrder(deliveryOrder);
    setIsDeliveryDialogOpen(true);
  };

  const filteredRequests = materialRequests.filter(request => {
    if (filters.status !== 'all' && request.status !== filters.status) return false;
    if (filters.priority !== 'all' && request.priority !== filters.priority) return false;
    if (filters.search && !request.request_number.toLowerCase().includes(filters.search.toLowerCase()) &&
        !request.requested_by.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const getStatusBadge = (status: MaterialRequest['status']) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline">Draft</Badge>;
      case 'submitted':
        return <Badge variant="secondary">Submitted</Badge>;
      case 'approved':
        return <Badge variant="default">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'ordered':
        return <Badge className="bg-blue-600">Ordered</Badge>;
      case 'delivered':
        return <Badge className="bg-green-600">Delivered</Badge>;
      case 'completed':
        return <Badge className="bg-gray-600">Completed</Badge>;
    }
  };

  const getPriorityBadge = (priority: MaterialRequest['priority']) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive">Urgent</Badge>;
      case 'high':
        return <Badge variant="destructive" className="bg-orange-600">High</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
    }
  };

  const getLowStockItems = () => {
    return materialItems.filter(item => item.stock_quantity <= item.minimum_stock);
  };

  const totalRequestValue = useMemo(() => {
    return filteredRequests.reduce((sum, request) => sum + request.total_amount, 0);
  }, [filteredRequests]);

  const getPendingDeliveries = () => {
    return deliveryOrders.filter(order => order.status === 'pending').length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Materials Management</h1>
          <p className="text-muted-foreground">
            Manage material requests, approvals, and deliveries
          </p>
        </div>
        <Button onClick={() => setIsRequestDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Request
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredRequests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{getLowStockItems().length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Deliveries</CardTitle>
            <Truck className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{getPendingDeliveries()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Package className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              Rp {(totalRequestValue / 1000000).toFixed(1)}M
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="requests">Material Requests</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="deliveries">Deliveries</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Material Requests Tab */}
        <TabsContent value="requests" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search</label>
                  <Input
                    placeholder="Search requests..."
                    value={filters.search}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select value={filters.priority} onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Requests Table */}
          <Card>
            <CardHeader>
              <CardTitle>Material Requests</CardTitle>
              <CardDescription>
                Track and manage all material requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request #</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.request_number}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          {request.requested_by}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {request.project_location}
                        </div>
                      </TableCell>
                      <TableCell>{getPriorityBadge(request.priority)}</TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>Rp {new Intl.NumberFormat('id-ID').format(request.total_amount)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {format(new Date(request.requested_at), 'dd MMM yyyy')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4" />
                          </Button>
                          {request.status === 'submitted' && (
                            <>
                              <Button size="sm" variant="default">
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="destructive">
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Material Inventory</CardTitle>
              <CardDescription>
                Current stock levels and material information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Min Stock</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materialItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.specification}</p>
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={item.stock_quantity <= item.minimum_stock ? 'text-red-600 font-medium' : ''}>
                            {item.stock_quantity} {item.unit}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{item.minimum_stock} {item.unit}</TableCell>
                      <TableCell>Rp {item.unit_price ? new Intl.NumberFormat('id-ID').format(item.unit_price) : '-'}</TableCell>
                      <TableCell>{item.location}</TableCell>
                      <TableCell>
                        {item.stock_quantity <= item.minimum_stock ? (
                          <Badge variant="destructive">Low Stock</Badge>
                        ) : (
                          <Badge variant="default">In Stock</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Deliveries Tab */}
        <TabsContent value="deliveries" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Delivery Orders</CardTitle>
              <CardDescription>
                Track incoming deliveries and receive materials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>DO Number</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Delivery Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveryOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.do_number}</TableCell>
                      <TableCell>{order.supplier}</TableCell>
                      <TableCell>
                        {format(new Date(order.delivery_date), 'dd MMM yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={order.status === 'completed' ? 'default' : 'secondary'}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.items.length} items</TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleViewDeliveryOrder(order)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          {order.status === 'pending' ? 'Receive' : 'View'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Low Stock Alert</CardTitle>
                <CardDescription>
                  Materials that need restocking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {getLowStockItems().map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-2 border rounded">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.location}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-red-600 font-medium">{item.stock_quantity} {item.unit}</p>
                        <p className="text-xs text-muted-foreground">Min: {item.minimum_stock}</p>
                      </div>
                    </div>
                  ))}
                  {getLowStockItems().length === 0 && (
                    <p className="text-center text-muted-foreground py-4">
                      All materials are adequately stocked
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Request Summary</CardTitle>
                <CardDescription>
                  Overview of material requests by status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {['submitted', 'approved', 'delivered', 'completed'].map((status) => {
                    const count = materialRequests.filter(r => r.status === status).length;
                    const value = materialRequests
                      .filter(r => r.status === status)
                      .reduce((sum, r) => sum + r.total_amount, 0);
                    
                    return (
                      <div key={status} className="flex justify-between items-center p-2 border rounded">
                        <div className="flex items-center gap-2">
                          {getStatusBadge(status as MaterialRequest['status'])}
                          <span className="capitalize">{status}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{count} requests</p>
                          <p className="text-xs text-muted-foreground">
                            Rp {new Intl.NumberFormat('id-ID').format(value)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Material Request Dialog */}
      <MaterialRequestDialog
        isOpen={isRequestDialogOpen}
        onClose={() => setIsRequestDialogOpen(false)}
        onSubmit={handleSubmitRequest}
      />

      {/* Delivery Order Dialog */}
      <DeliveryOrderDialog
        deliveryOrder={selectedDeliveryOrder}
        isOpen={isDeliveryDialogOpen}
        onClose={() => setIsDeliveryDialogOpen(false)}
        onReceive={handleReceiveDelivery}
      />
    </div>
  );
}