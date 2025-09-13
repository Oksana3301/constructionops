"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  MessageSquare, 
  Calendar, 
  User, 
  Plus,
  Filter,
  Timer,
  FileText,
  Eye
} from "lucide-react";
import { format } from "date-fns";

// Types untuk RFI Management
interface RFIItem {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'submitted' | 'under_review' | 'pending_response' | 'resolved' | 'closed';
  submitted_by: string;
  submitted_at: string;
  assigned_to?: string;
  due_date: string;
  sla_hours: number;
  time_remaining: number; // in hours
  responses: RFIResponse[];
  attachments: string[];
  location: string;
  trade: string;
}

interface RFIResponse {
  id: string;
  rfi_id: string;
  response_text: string;
  response_type: 'clarification' | 'decision' | 'approval' | 'rejection';
  responded_by: string;
  responded_at: string;
  attachments: string[];
}

// Mock data untuk RFI Items
const mockRFIItems: RFIItem[] = [
  {
    id: "rfi-001",
    title: "Perubahan Spesifikasi Beton K-300",
    description: "Apakah bisa menggunakan beton K-250 untuk lantai basement mengingat kondisi tanah yang stabil?",
    category: "Struktur",
    priority: "high",
    status: "submitted",
    submitted_by: "Ahmad Mandor",
    submitted_at: "2024-01-15T08:00:00Z",
    due_date: "2024-01-17T17:00:00Z",
    sla_hours: 48,
    time_remaining: 32,
    responses: [],
    attachments: ["/rfi/rfi-001-soil-test.pdf", "/rfi/rfi-001-drawing.dwg"],
    location: "Basement - Area A",
    trade: "Struktur"
  },
  {
    id: "rfi-002",
    title: "Konfirmasi Dimensi Ruang Server",
    description: "Dimensi ruang server di gambar berbeda dengan kondisi existing. Mohon konfirmasi dimensi yang benar.",
    category: "Arsitektur",
    priority: "medium",
    status: "under_review",
    submitted_by: "Budi Tukang",
    submitted_at: "2024-01-14T14:30:00Z",
    assigned_to: "Project Manager",
    due_date: "2024-01-16T14:30:00Z",
    sla_hours: 48,
    time_remaining: 18,
    responses: [
      {
        id: "resp-001",
        rfi_id: "rfi-002",
        response_text: "Sedang dikonfirmasi dengan arsitek. Akan ada update dalam 24 jam.",
        response_type: "clarification",
        responded_by: "Project Manager",
        responded_at: "2024-01-14T16:00:00Z",
        attachments: []
      }
    ],
    attachments: ["/rfi/rfi-002-photo1.jpg", "/rfi/rfi-002-photo2.jpg"],
    location: "Lantai 2 - Ruang Server",
    trade: "Arsitektur"
  },
  {
    id: "rfi-003",
    title: "Persetujuan Material Alternatif Pipa",
    description: "Material pipa yang dispecifikasi tidak tersedia. Mohon persetujuan untuk menggunakan material alternatif.",
    category: "MEP",
    priority: "critical",
    status: "pending_response",
    submitted_by: "Eko Listrik",
    submitted_at: "2024-01-13T10:00:00Z",
    assigned_to: "Technical Manager",
    due_date: "2024-01-15T10:00:00Z",
    sla_hours: 48,
    time_remaining: -8, // Overdue
    responses: [
      {
        id: "resp-002",
        rfi_id: "rfi-003",
        response_text: "Mohon kirimkan spesifikasi material alternatif untuk review.",
        response_type: "clarification",
        responded_by: "Technical Manager",
        responded_at: "2024-01-13T14:00:00Z",
        attachments: []
      }
    ],
    attachments: ["/rfi/rfi-003-spec.pdf"],
    location: "Lantai 1 - Utility Room",
    trade: "MEP"
  },
  {
    id: "rfi-004",
    title: "Konfirmasi Finishing Dinding Lobby",
    description: "Finishing dinding lobby sudah disetujui. Dapat dilanjutkan sesuai spesifikasi.",
    category: "Finishing",
    priority: "low",
    status: "resolved",
    submitted_by: "Sari Interior",
    submitted_at: "2024-01-12T09:00:00Z",
    assigned_to: "Design Manager",
    due_date: "2024-01-14T09:00:00Z",
    sla_hours: 48,
    time_remaining: 0,
    responses: [
      {
        id: "resp-003",
        rfi_id: "rfi-004",
        response_text: "Disetujui. Lanjutkan sesuai spesifikasi di drawing A-101.",
        response_type: "approval",
        responded_by: "Design Manager",
        responded_at: "2024-01-12T15:00:00Z",
        attachments: ["/rfi/rfi-004-approval.pdf"]
      }
    ],
    attachments: ["/rfi/rfi-004-sample.jpg"],
    location: "Ground Floor - Lobby",
    trade: "Finishing"
  }
];

const statusColumns = [
  { id: 'submitted', title: 'Submitted', color: 'bg-blue-100 border-blue-300' },
  { id: 'under_review', title: 'Under Review', color: 'bg-yellow-100 border-yellow-300' },
  { id: 'pending_response', title: 'Pending Response', color: 'bg-orange-100 border-orange-300' },
  { id: 'resolved', title: 'Resolved', color: 'bg-green-100 border-green-300' },
  { id: 'closed', title: 'Closed', color: 'bg-gray-100 border-gray-300' }
];

function SLATimer({ timeRemaining }: { timeRemaining: number }) {
  const isOverdue = timeRemaining < 0;
  const isUrgent = timeRemaining <= 8 && timeRemaining > 0;
  
  const formatTime = (hours: number) => {
    const absHours = Math.abs(hours);
    const days = Math.floor(absHours / 24);
    const remainingHours = absHours % 24;
    
    if (days > 0) {
      return `${days}d ${remainingHours}h`;
    }
    return `${remainingHours}h`;
  };

  return (
    <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
      isOverdue ? 'bg-red-100 text-red-700' : 
      isUrgent ? 'bg-orange-100 text-orange-700' : 
      'bg-green-100 text-green-700'
    }`}>
      <Timer className="h-3 w-3" />
      {isOverdue ? `Overdue ${formatTime(timeRemaining)}` : formatTime(timeRemaining)}
    </div>
  );
}

function RFICard({ rfi, onViewDetails, onAddResponse }: {
  rfi: RFIItem;
  onViewDetails: (rfi: RFIItem) => void;
  onAddResponse: (rfi: RFIItem) => void;
}) {
  const getPriorityBadge = (priority: RFIItem['priority']) => {
    switch (priority) {
      case 'critical':
        return <Badge variant="destructive">Critical</Badge>;
      case 'high':
        return <Badge variant="destructive" className="bg-orange-600">High</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
    }
  };

  return (
    <Card className="mb-3 hover:shadow-md transition-shadow cursor-pointer">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-sm font-medium line-clamp-2">
              {rfi.title}
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              {rfi.id} • {rfi.location}
            </CardDescription>
          </div>
          {getPriorityBadge(rfi.priority)}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground line-clamp-2">
            {rfi.description}
          </p>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            {rfi.submitted_by}
            <span>•</span>
            <Calendar className="h-3 w-3" />
            {format(new Date(rfi.submitted_at), 'dd MMM')}
          </div>
          
          <div className="flex items-center justify-between">
            <SLATimer timeRemaining={rfi.time_remaining} />
            <div className="flex items-center gap-1">
              {rfi.attachments.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  <FileText className="h-3 w-3 mr-1" />
                  {rfi.attachments.length}
                </Badge>
              )}
              {rfi.responses.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  <MessageSquare className="h-3 w-3 mr-1" />
                  {rfi.responses.length}
                </Badge>
              )}
            </div>
          </div>
          
          <div className="flex gap-2 pt-2">
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1 text-xs"
              onClick={() => onViewDetails(rfi)}
            >
              <Eye className="h-3 w-3 mr-1" />
              View
            </Button>
            {rfi.status !== 'resolved' && rfi.status !== 'closed' && (
              <Button 
                size="sm" 
                className="flex-1 text-xs"
                onClick={() => onAddResponse(rfi)}
              >
                <MessageSquare className="h-3 w-3 mr-1" />
                Respond
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RFIDetailsDialog({ rfi, isOpen, onClose }: {
  rfi: RFIItem | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!rfi) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {rfi.title}
            <Badge variant={rfi.priority === 'critical' ? 'destructive' : 'secondary'}>
              {rfi.priority}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            {rfi.id} • {rfi.location} • {rfi.trade}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Submitted By</label>
              <p className="text-sm text-muted-foreground">{rfi.submitted_by}</p>
            </div>
            <div>
              <label className="text-sm font-medium">Submitted At</label>
              <p className="text-sm text-muted-foreground">
                {format(new Date(rfi.submitted_at), 'dd MMM yyyy HH:mm')}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Due Date</label>
              <p className="text-sm text-muted-foreground">
                {format(new Date(rfi.due_date), 'dd MMM yyyy HH:mm')}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">SLA Status</label>
              <SLATimer timeRemaining={rfi.time_remaining} />
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium">Description</label>
            <p className="text-sm text-muted-foreground mt-1">{rfi.description}</p>
          </div>
          
          {rfi.attachments.length > 0 && (
            <div>
              <label className="text-sm font-medium">Attachments</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {rfi.attachments.map((attachment, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    <FileText className="h-3 w-3 mr-1" />
                    {attachment.split('/').pop()}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {rfi.responses.length > 0 && (
            <div>
              <label className="text-sm font-medium">Responses ({rfi.responses.length})</label>
              <div className="space-y-3 mt-2">
                {rfi.responses.map((response) => (
                  <Card key={response.id} className="p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {response.responded_by.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{response.responded_by}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(response.responded_at), 'dd MMM yyyy HH:mm')}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {response.response_type}
                      </Badge>
                    </div>
                    <p className="text-sm">{response.response_text}</p>
                    {response.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {response.attachments.map((attachment, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            <FileText className="h-3 w-3 mr-1" />
                            {attachment.split('/').pop()}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddResponseDialog({ rfi, isOpen, onClose, onSubmit }: {
  rfi: RFIItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (response: Omit<RFIResponse, 'id' | 'rfi_id' | 'responded_at'>) => void;
}) {
  const [responseText, setResponseText] = useState('');
  const [responseType, setResponseType] = useState<RFIResponse['response_type']>('clarification');

  const handleSubmit = () => {
    if (!responseText.trim()) return;
    
    onSubmit({
      response_text: responseText,
      response_type: responseType,
      responded_by: 'Current User',
      attachments: []
    });
    
    setResponseText('');
    setResponseType('clarification');
    onClose();
  };

  if (!rfi) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Response to RFI</DialogTitle>
          <DialogDescription>
            {rfi.title} • {rfi.id}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Response Type</label>
            <Select value={responseType} onValueChange={(value: RFIResponse['response_type']) => setResponseType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="clarification">Clarification</SelectItem>
                <SelectItem value="decision">Decision</SelectItem>
                <SelectItem value="approval">Approval</SelectItem>
                <SelectItem value="rejection">Rejection</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Response</label>
            <Textarea
              placeholder="Enter your response..."
              value={responseText}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setResponseText(e.target.value)}
              rows={4}
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!responseText.trim()}
            >
              Submit Response
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function RFIPage() {
  const [rfiItems, setRfiItems] = useState(mockRFIItems);
  const [selectedRFI, setSelectedRFI] = useState<RFIItem | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isResponseOpen, setIsResponseOpen] = useState(false);
  const [filters, setFilters] = useState({
    priority: 'all',
    category: 'all',
    trade: 'all',
    search: ''
  });

  const handleViewDetails = (rfi: RFIItem) => {
    setSelectedRFI(rfi);
    setIsDetailsOpen(true);
  };

  const handleAddResponse = (rfi: RFIItem) => {
    setSelectedRFI(rfi);
    setIsResponseOpen(true);
  };

  const handleSubmitResponse = (response: Omit<RFIResponse, 'id' | 'rfi_id' | 'responded_at'>) => {
    if (!selectedRFI) return;

    const newResponse: RFIResponse = {
      ...response,
      id: `resp-${Date.now()}`,
      rfi_id: selectedRFI.id,
      responded_at: new Date().toISOString()
    };

    const updatedItems = rfiItems.map(item => {
      if (item.id === selectedRFI.id) {
        const updatedItem = {
          ...item,
          responses: [...item.responses, newResponse]
        };
        
        // Update status based on response type
        if (response.response_type === 'approval' || response.response_type === 'decision') {
          updatedItem.status = 'resolved';
        } else if (response.response_type === 'clarification') {
          updatedItem.status = 'pending_response';
        }
        
        return updatedItem;
      }
      return item;
    });

    setRfiItems(updatedItems);
  };

  const filteredItems = rfiItems.filter(item => {
    if (filters.priority !== 'all' && item.priority !== filters.priority) return false;
    if (filters.category !== 'all' && item.category !== filters.category) return false;
    if (filters.trade !== 'all' && item.trade !== filters.trade) return false;
    if (filters.search && !item.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !item.description.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const getColumnItems = (status: string) => {
    return filteredItems.filter(item => item.status === status);
  };

  const getOverdueCount = () => {
    return filteredItems.filter(item => item.time_remaining < 0).length;
  };

  const getUrgentCount = () => {
    return filteredItems.filter(item => item.time_remaining <= 8 && item.time_remaining > 0).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">RFI Management</h1>
          <p className="text-muted-foreground">
            Request for Information tracking with SLA monitoring
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New RFI
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total RFIs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredItems.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{getOverdueCount()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{getUrgentCount()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {getColumnItems('resolved').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <Input
                placeholder="Search RFI..."
                value={filters.search}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Select value={filters.priority} onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Struktur">Struktur</SelectItem>
                  <SelectItem value="Arsitektur">Arsitektur</SelectItem>
                  <SelectItem value="MEP">MEP</SelectItem>
                  <SelectItem value="Finishing">Finishing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Trade</label>
              <Select value={filters.trade} onValueChange={(value) => setFilters(prev => ({ ...prev, trade: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Trades</SelectItem>
                  <SelectItem value="Struktur">Struktur</SelectItem>
                  <SelectItem value="Arsitektur">Arsitektur</SelectItem>
                  <SelectItem value="MEP">MEP</SelectItem>
                  <SelectItem value="Finishing">Finishing</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {statusColumns.map((column) => {
          const columnItems = getColumnItems(column.id);
          return (
            <Card key={column.id} className={`${column.color} border-2`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  {column.title}
                  <Badge variant="secondary" className="ml-2">
                    {columnItems.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {columnItems.map((rfi) => (
                    <RFICard
                      key={rfi.id}
                      rfi={rfi}
                      onViewDetails={handleViewDetails}
                      onAddResponse={handleAddResponse}
                    />
                  ))}
                  {columnItems.length === 0 && (
                    <div className="text-center text-muted-foreground text-sm py-8">
                      No RFIs in this status
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* RFI Details Dialog */}
      <RFIDetailsDialog
        rfi={selectedRFI}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />

      {/* Add Response Dialog */}
      <AddResponseDialog
        rfi={selectedRFI}
        isOpen={isResponseOpen}
        onClose={() => setIsResponseOpen(false)}
        onSubmit={handleSubmitResponse}
      />
    </div>
  );
}