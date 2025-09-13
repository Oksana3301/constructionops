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
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  Eye, 
  Download, 
  Upload, 
  FileText, 
  Camera, 
  Plus, 
  Search, 
  Filter,
  MapPin,
  User,
  Calendar,
  ClipboardCheck,
  Target,
  TrendingUp,
  Award
} from "lucide-react";
import { format } from "date-fns";

// Types untuk QC Management
interface QCGate {
  id: string;
  gate_number: string;
  gate_name: string;
  description: string;
  location: string;
  phase: string;
  status: 'pending' | 'in_progress' | 'passed' | 'failed' | 'on_hold';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_inspector: string;
  scheduled_date: string;
  completed_date?: string;
  checklist_items: QCChecklistItem[];
  attachments: QCAttachment[];
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface QCChecklistItem {
  id: string;
  category: string;
  item_name: string;
  description: string;
  requirement: string;
  status: 'pending' | 'passed' | 'failed' | 'na';
  inspector_notes?: string;
  photos: string[];
  is_critical: boolean;
  checked_at?: string;
  checked_by?: string;
}

interface QCAttachment {
  id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  uploaded_by: string;
  uploaded_at: string;
  file_url: string;
}

interface QCReport {
  id: string;
  gate_id: string;
  report_number: string;
  inspector: string;
  inspection_date: string;
  overall_status: 'passed' | 'failed' | 'conditional';
  total_items: number;
  passed_items: number;
  failed_items: number;
  critical_failures: number;
  recommendations: string[];
  next_actions: string[];
  generated_at: string;
}

// Mock data untuk QC Gates
const mockQCGates: QCGate[] = [
  {
    id: "qc-001",
    gate_number: "QC-G001",
    gate_name: "Foundation Inspection",
    description: "Quality control inspection for foundation work including reinforcement and concrete quality",
    location: "Block A - Foundation Area",
    phase: "Structure",
    status: "in_progress",
    priority: "high",
    assigned_inspector: "Ir. Budi Santoso",
    scheduled_date: "2024-01-16T08:00:00Z",
    checklist_items: [
      {
        id: "item-001",
        category: "Reinforcement",
        item_name: "Rebar Spacing",
        description: "Check reinforcement bar spacing according to drawing",
        requirement: "Spacing ±10mm tolerance",
        status: "passed",
        inspector_notes: "Spacing checked and within tolerance",
        photos: ["/qc/rebar-spacing-1.jpg", "/qc/rebar-spacing-2.jpg"],
        is_critical: true,
        checked_at: "2024-01-16T09:30:00Z",
        checked_by: "Ir. Budi Santoso"
      },
      {
        id: "item-002",
        category: "Reinforcement",
        item_name: "Rebar Grade",
        description: "Verify reinforcement bar grade and certification",
        requirement: "Grade 40 with SNI certification",
        status: "pending",
        photos: [],
        is_critical: true
      },
      {
        id: "item-003",
        category: "Concrete",
        item_name: "Concrete Mix",
        description: "Check concrete mix design and slump test",
        requirement: "fc' 25 MPa, slump 10-15 cm",
        status: "pending",
        photos: [],
        is_critical: true
      },
      {
        id: "item-004",
        category: "Formwork",
        item_name: "Formwork Alignment",
        description: "Check formwork alignment and stability",
        requirement: "±5mm tolerance, stable and secure",
        status: "pending",
        photos: [],
        is_critical: false
      }
    ],
    attachments: [
      {
        id: "att-001",
        file_name: "foundation-drawing.pdf",
        file_type: "application/pdf",
        file_size: 2048576,
        uploaded_by: "Project Manager",
        uploaded_at: "2024-01-15T14:00:00Z",
        file_url: "/attachments/foundation-drawing.pdf"
      }
    ],
    notes: "Foundation inspection for Block A. Critical items must pass before concrete pouring.",
    created_by: "Project Manager",
    created_at: "2024-01-15T10:00:00Z",
    updated_at: "2024-01-16T09:30:00Z"
  },
  {
    id: "qc-002",
    gate_number: "QC-G002",
    gate_name: "MEP Rough-in Inspection",
    description: "Mechanical, Electrical, and Plumbing rough-in inspection before wall closing",
    location: "Floor 2 - Unit 201-205",
    phase: "MEP",
    status: "passed",
    priority: "medium",
    assigned_inspector: "Ir. Sari Elektro",
    scheduled_date: "2024-01-14T13:00:00Z",
    completed_date: "2024-01-14T16:30:00Z",
    checklist_items: [
      {
        id: "item-005",
        category: "Electrical",
        item_name: "Cable Routing",
        description: "Check electrical cable routing and protection",
        requirement: "Proper conduit installation, no sharp bends",
        status: "passed",
        inspector_notes: "All cables properly routed in conduits",
        photos: ["/qc/cable-routing-1.jpg"],
        is_critical: true,
        checked_at: "2024-01-14T14:00:00Z",
        checked_by: "Ir. Sari Elektro"
      },
      {
        id: "item-006",
        category: "Plumbing",
        item_name: "Pipe Installation",
        description: "Check water and waste pipe installation",
        requirement: "Proper slope, no leaks, secure mounting",
        status: "passed",
        inspector_notes: "All pipes installed correctly with proper slope",
        photos: ["/qc/pipe-install-1.jpg", "/qc/pipe-install-2.jpg"],
        is_critical: true,
        checked_at: "2024-01-14T15:00:00Z",
        checked_by: "Ir. Sari Elektro"
      },
      {
        id: "item-007",
        category: "HVAC",
        item_name: "Duct Installation",
        description: "Check HVAC duct installation and sealing",
        requirement: "Proper support, sealed joints, insulation",
        status: "passed",
        inspector_notes: "Ducts properly installed and sealed",
        photos: ["/qc/duct-install-1.jpg"],
        is_critical: false,
        checked_at: "2024-01-14T16:00:00Z",
        checked_by: "Ir. Sari Elektro"
      }
    ],
    attachments: [
      {
        id: "att-002",
        file_name: "mep-inspection-report.pdf",
        file_type: "application/pdf",
        file_size: 1536000,
        uploaded_by: "Ir. Sari Elektro",
        uploaded_at: "2024-01-14T16:30:00Z",
        file_url: "/attachments/mep-inspection-report.pdf"
      }
    ],
    notes: "MEP rough-in inspection completed successfully. Ready for wall closing.",
    created_by: "MEP Coordinator",
    created_at: "2024-01-13T09:00:00Z",
    updated_at: "2024-01-14T16:30:00Z"
  },
  {
    id: "qc-003",
    gate_number: "QC-G003",
    gate_name: "Finishing Quality Check",
    description: "Final quality check for finishing work including tiles, paint, and fixtures",
    location: "Floor 1 - Lobby Area",
    phase: "Finishing",
    status: "failed",
    priority: "critical",
    assigned_inspector: "Ir. Ahmad Finishing",
    scheduled_date: "2024-01-15T10:00:00Z",
    completed_date: "2024-01-15T14:00:00Z",
    checklist_items: [
      {
        id: "item-008",
        category: "Tiles",
        item_name: "Tile Installation",
        description: "Check tile installation quality and alignment",
        requirement: "Level surface, consistent gaps, no cracks",
        status: "failed",
        inspector_notes: "Found several loose tiles and uneven gaps",
        photos: ["/qc/tile-defect-1.jpg", "/qc/tile-defect-2.jpg"],
        is_critical: true,
        checked_at: "2024-01-15T11:00:00Z",
        checked_by: "Ir. Ahmad Finishing"
      },
      {
        id: "item-009",
        category: "Paint",
        item_name: "Paint Quality",
        description: "Check paint application and finish quality",
        requirement: "Smooth finish, no brush marks, consistent color",
        status: "passed",
        inspector_notes: "Paint quality acceptable",
        photos: ["/qc/paint-finish-1.jpg"],
        is_critical: false,
        checked_at: "2024-01-15T12:00:00Z",
        checked_by: "Ir. Ahmad Finishing"
      }
    ],
    attachments: [],
    notes: "Finishing inspection failed due to tile installation issues. Rework required.",
    created_by: "Site Manager",
    created_at: "2024-01-14T16:00:00Z",
    updated_at: "2024-01-15T14:00:00Z"
  }
];

function QCGateDialog({ gate, isOpen, onClose, onUpdate }: {
  gate: QCGate | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (gateId: string, updates: Partial<QCGate>) => void;
}) {
  const [checklistItems, setChecklistItems] = useState<QCChecklistItem[]>([]);
  const [notes, setNotes] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<{[key: string]: File[]}>({});

  const handleItemStatusChange = (itemId: string, status: QCChecklistItem['status'], inspectorNotes?: string) => {
    const updatedItems = checklistItems.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          status,
          inspector_notes: inspectorNotes || item.inspector_notes,
          checked_at: new Date().toISOString(),
          checked_by: 'Current Inspector'
        };
      }
      return item;
    });
    setChecklistItems(updatedItems);
  };

  const handlePhotoUpload = (itemId: string, files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    setSelectedPhotos(prev => ({
      ...prev,
      [itemId]: [...(prev[itemId] || []), ...fileArray]
    }));
  };

  const calculateProgress = () => {
    if (checklistItems.length === 0) return 0;
    const completedItems = checklistItems.filter(item => item.status !== 'pending').length;
    return (completedItems / checklistItems.length) * 100;
  };

  const getOverallStatus = (): QCGate['status'] => {
    const criticalItems = checklistItems.filter(item => item.is_critical);
    const hasCriticalFailures = criticalItems.some(item => item.status === 'failed');
    
    if (hasCriticalFailures) return 'failed';
    
    const allItemsChecked = checklistItems.every(item => item.status !== 'pending');
    if (!allItemsChecked) return 'in_progress';
    
    const hasFailures = checklistItems.some(item => item.status === 'failed');
    return hasFailures ? 'failed' : 'passed';
  };

  const handleSaveInspection = () => {
    if (!gate) return;
    
    const overallStatus = getOverallStatus();
    const updates: Partial<QCGate> = {
      checklist_items: checklistItems,
      status: overallStatus,
      notes,
      updated_at: new Date().toISOString()
    };
    
    if (overallStatus === 'passed' || overallStatus === 'failed') {
      updates.completed_date = new Date().toISOString();
    }
    
    onUpdate(gate.id, updates);
    onClose();
  };

  if (!gate) return null;

  // Initialize checklist items when gate changes
  if (checklistItems.length === 0 && gate.checklist_items.length > 0) {
    setChecklistItems(gate.checklist_items);
    setNotes(gate.notes || '');
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            {gate.gate_name} - {gate.gate_number}
          </DialogTitle>
          <DialogDescription>
            {gate.description} • {gate.location}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Gate Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Inspector</label>
              <p className="font-medium">{gate.assigned_inspector}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Phase</label>
              <p className="font-medium">{gate.phase}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Priority</label>
              <Badge variant={gate.priority === 'critical' ? 'destructive' : gate.priority === 'high' ? 'default' : 'secondary'}>
                {gate.priority}
              </Badge>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Progress</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${calculateProgress()}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{Math.round(calculateProgress())}%</span>
              </div>
            </div>
          </div>
          
          {/* Checklist Items */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quality Checklist</h3>
            
            {checklistItems.map((item) => (
              <Card key={item.id} className={`${item.is_critical ? 'border-orange-200 bg-orange-50/50' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base">{item.item_name}</CardTitle>
                        {item.is_critical && (
                          <Badge variant="destructive" className="text-xs">
                            Critical
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="mt-1">
                        <strong>Category:</strong> {item.category} • <strong>Requirement:</strong> {item.requirement}
                      </CardDescription>
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select 
                        value={item.status} 
                        onValueChange={(value: QCChecklistItem['status']) => handleItemStatusChange(item.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="passed">Passed</SelectItem>
                          <SelectItem value="failed">Failed</SelectItem>
                          <SelectItem value="na">N/A</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      {item.status === 'passed' && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                      {item.status === 'failed' && <XCircle className="h-5 w-5 text-red-600" />}
                      {item.status === 'pending' && <Clock className="h-5 w-5 text-yellow-600" />}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  {/* Inspector Notes */}
                  <div>
                    <label className="text-sm font-medium">Inspector Notes</label>
                    <Textarea
                      placeholder="Add inspection notes..."
                      value={item.inspector_notes || ''}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                        const updatedItems = checklistItems.map(i => 
                          i.id === item.id ? { ...i, inspector_notes: e.target.value } : i
                        );
                        setChecklistItems(updatedItems);
                      }}
                      rows={2}
                    />
                  </div>
                  
                  {/* Photo Upload */}
                  <div>
                    <label className="text-sm font-medium">Photos</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handlePhotoUpload(item.id, e.target.files)}
                        className="flex-1"
                      />
                      <Button size="sm" variant="outline">
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {/* Existing Photos */}
                    {item.photos.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {item.photos.map((photo, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            <Camera className="h-3 w-3 mr-1" />
                            Photo {index + 1}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    {/* New Photos */}
                    {selectedPhotos[item.id] && selectedPhotos[item.id].length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedPhotos[item.id].map((file, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            <Plus className="h-3 w-3 mr-1" />
                            {file.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Checked Info */}
                  {item.checked_at && (
                    <div className="text-xs text-muted-foreground">
                      Checked by {item.checked_by} on {format(new Date(item.checked_at), 'dd MMM yyyy HH:mm')}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Overall Notes */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Overall Inspection Notes</label>
            <Textarea
              placeholder="Add overall notes for this inspection..."
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
          
          {/* Actions */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="font-medium">Overall Status: </span>
                <Badge variant={getOverallStatus() === 'passed' ? 'default' : getOverallStatus() === 'failed' ? 'destructive' : 'secondary'}>
                  {getOverallStatus()}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {checklistItems.filter(item => item.status !== 'pending').length} of {checklistItems.length} items completed
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSaveInspection}>
                Save Inspection
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function QCReportDialog({ gate, isOpen, onClose }: {
  gate: QCGate | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!gate) return null;

  const generateReport = () => {
    const totalItems = gate.checklist_items.length;
    const passedItems = gate.checklist_items.filter(item => item.status === 'passed').length;
    const failedItems = gate.checklist_items.filter(item => item.status === 'failed').length;
    const criticalFailures = gate.checklist_items.filter(item => item.is_critical && item.status === 'failed').length;
    
    const report: QCReport = {
      id: `report-${Date.now()}`,
      gate_id: gate.id,
      report_number: `QCR-${gate.gate_number}-${format(new Date(), 'yyyyMMdd')}`,
      inspector: gate.assigned_inspector,
      inspection_date: gate.completed_date || new Date().toISOString(),
      overall_status: gate.status === 'passed' ? 'passed' : gate.status === 'failed' ? 'failed' : 'conditional',
      total_items: totalItems,
      passed_items: passedItems,
      failed_items: failedItems,
      critical_failures: criticalFailures,
      recommendations: [
        "Continue monitoring quality standards",
        "Address any failed items before proceeding",
        "Maintain documentation for future reference"
      ],
      next_actions: [
        "Review and approve for next phase",
        "Schedule follow-up inspection if needed",
        "Update project quality records"
      ],
      generated_at: new Date().toISOString()
    };
    
    return report;
  };

  const report = generateReport();

  const exportReport = () => {
    // In a real application, this would generate and download a PDF report
    const reportData = {
      ...report,
      gate_details: gate,
      checklist_details: gate.checklist_items
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.report_number}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            QC Inspection Report - {report.report_number}
          </DialogTitle>
          <DialogDescription>
            Generated on {format(new Date(report.generated_at), 'dd MMM yyyy HH:mm')}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Report Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Overall Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge 
                  variant={report.overall_status === 'passed' ? 'default' : report.overall_status === 'failed' ? 'destructive' : 'secondary'}
                  className="text-lg px-3 py-1"
                >
                  {report.overall_status.toUpperCase()}
                </Badge>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{report.total_items}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Passed Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{report.passed_items}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Failed Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{report.failed_items}</div>
              </CardContent>
            </Card>
          </div>
          
          {/* Gate Information */}
          <Card>
            <CardHeader>
              <CardTitle>Gate Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Gate Name</label>
                  <p>{gate.gate_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location</label>
                  <p>{gate.location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Inspector</label>
                  <p>{report.inspector}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Inspection Date</label>
                  <p>{format(new Date(report.inspection_date), 'dd MMM yyyy HH:mm')}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <p>{gate.description}</p>
              </div>
            </CardContent>
          </Card>
          
          {/* Checklist Results */}
          <Card>
            <CardHeader>
              <CardTitle>Checklist Results</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Critical</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gate.checklist_items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.item_name}</p>
                          <p className="text-xs text-muted-foreground">{item.requirement}</p>
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={item.status === 'passed' ? 'default' : item.status === 'failed' ? 'destructive' : 'secondary'}
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {item.is_critical ? (
                          <Badge variant="destructive" className="text-xs">Critical</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">Standard</Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="text-sm truncate">{item.inspector_notes || '-'}</p>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          {/* Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {report.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{rec}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Next Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {report.next_actions.map((action, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Target className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{action}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
          
          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={exportReport}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function QCPage() {
  const [qcGates, setQCGates] = useState(mockQCGates);
  const [selectedGate, setSelectedGate] = useState<QCGate | null>(null);
  const [isInspectionDialogOpen, setIsInspectionDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('gates');
  const [filters, setFilters] = useState({
    status: 'all',
    phase: 'all',
    priority: 'all',
    search: ''
  });

  const handleUpdateGate = (gateId: string, updates: Partial<QCGate>) => {
    setQCGates(gates => gates.map(gate => 
      gate.id === gateId ? { ...gate, ...updates } : gate
    ));
  };

  const handleStartInspection = (gate: QCGate) => {
    setSelectedGate(gate);
    setIsInspectionDialogOpen(true);
  };

  const handleViewReport = (gate: QCGate) => {
    setSelectedGate(gate);
    setIsReportDialogOpen(true);
  };

  const filteredGates = useMemo(() => {
    return qcGates.filter(gate => {
      if (filters.status !== 'all' && gate.status !== filters.status) return false;
      if (filters.phase !== 'all' && gate.phase !== filters.phase) return false;
      if (filters.priority !== 'all' && gate.priority !== filters.priority) return false;
      if (filters.search && !gate.gate_name.toLowerCase().includes(filters.search.toLowerCase()) &&
          !gate.gate_number.toLowerCase().includes(filters.search.toLowerCase()) &&
          !gate.location.toLowerCase().includes(filters.search.toLowerCase())) return false;
      return true;
    });
  }, [qcGates, filters]);

  const getStatusBadge = (status: QCGate['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      case 'in_progress':
        return <Badge variant="secondary">In Progress</Badge>;
      case 'passed':
        return <Badge variant="default">Passed</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'on_hold':
        return <Badge className="bg-yellow-600">On Hold</Badge>;
    }
  };

  const getPriorityBadge = (priority: QCGate['priority']) => {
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

  const getGateStats = () => {
    const total = filteredGates.length;
    const pending = filteredGates.filter(g => g.status === 'pending').length;
    const inProgress = filteredGates.filter(g => g.status === 'in_progress').length;
    const passed = filteredGates.filter(g => g.status === 'passed').length;
    const failed = filteredGates.filter(g => g.status === 'failed').length;
    
    return { total, pending, inProgress, passed, failed };
  };

  const stats = getGateStats();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quality Control</h1>
          <p className="text-muted-foreground">
            Manage QC gates, inspections, and quality reports
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New QC Gate
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gates</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="gates">QC Gates</TabsTrigger>
          <TabsTrigger value="inspections">Active Inspections</TabsTrigger>
          <TabsTrigger value="reports">Reports & Analytics</TabsTrigger>
        </TabsList>

        {/* QC Gates Tab */}
        <TabsContent value="gates" className="space-y-4">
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
                    placeholder="Search gates..."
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
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="passed">Passed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="on_hold">On Hold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phase</label>
                  <Select value={filters.phase} onValueChange={(value) => setFilters(prev => ({ ...prev, phase: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Phases</SelectItem>
                      <SelectItem value="Structure">Structure</SelectItem>
                      <SelectItem value="MEP">MEP</SelectItem>
                      <SelectItem value="Finishing">Finishing</SelectItem>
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
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* QC Gates Table */}
          <Card>
            <CardHeader>
              <CardTitle>QC Gates</CardTitle>
              <CardDescription>
                Quality control gates and inspection checkpoints
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Gate</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Phase</TableHead>
                    <TableHead>Inspector</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGates.map((gate) => {
                    const progress = gate.checklist_items.length > 0 
                      ? (gate.checklist_items.filter(item => item.status !== 'pending').length / gate.checklist_items.length) * 100
                      : 0;
                    
                    return (
                      <TableRow key={gate.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{gate.gate_name}</p>
                            <p className="text-xs text-muted-foreground">{gate.gate_number}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                  style={{ width: `${progress}%` }}
                                ></div>
                              </div>
                              <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            {gate.location}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{gate.phase}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            {gate.assigned_inspector}
                          </div>
                        </TableCell>
                        <TableCell>{getPriorityBadge(gate.priority)}</TableCell>
                        <TableCell>{getStatusBadge(gate.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {format(new Date(gate.scheduled_date), 'dd MMM yyyy')}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleStartInspection(gate)}
                            >
                              <ClipboardCheck className="h-4 w-4" />
                            </Button>
                            {(gate.status === 'passed' || gate.status === 'failed') && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleViewReport(gate)}
                              >
                                <FileText className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Active Inspections Tab */}
        <TabsContent value="inspections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Inspections</CardTitle>
              <CardDescription>
                Currently ongoing quality inspections
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredGates.filter(gate => gate.status === 'in_progress').map((gate) => {
                  const progress = gate.checklist_items.length > 0 
                    ? (gate.checklist_items.filter(item => item.status !== 'pending').length / gate.checklist_items.length) * 100
                    : 0;
                  const criticalItems = gate.checklist_items.filter(item => item.is_critical).length;
                  const completedCritical = gate.checklist_items.filter(item => item.is_critical && item.status !== 'pending').length;
                  
                  return (
                    <Card key={gate.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">{gate.gate_name}</CardTitle>
                            <CardDescription>{gate.location} • {gate.phase}</CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            {getPriorityBadge(gate.priority)}
                            {getStatusBadge(gate.status)}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Inspector</label>
                              <p className="font-medium">{gate.assigned_inspector}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Progress</label>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                    style={{ width: `${progress}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm font-medium">{Math.round(progress)}%</span>
                              </div>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Critical Items</label>
                              <p className="font-medium">{completedCritical}/{criticalItems}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-muted-foreground">Total Items</label>
                              <p className="font-medium">
                                {gate.checklist_items.filter(item => item.status !== 'pending').length}/{gate.checklist_items.length}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex justify-end">
                            <Button 
                              onClick={() => handleStartInspection(gate)}
                              size="sm"
                            >
                              <ClipboardCheck className="h-4 w-4 mr-2" />
                              Continue Inspection
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                
                {filteredGates.filter(gate => gate.status === 'in_progress').length === 0 && (
                  <div className="text-center py-8">
                    <ClipboardCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No active inspections</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports & Analytics Tab */}
        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Quality Metrics</CardTitle>
                <CardDescription>
                  Overall quality performance indicators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Pass Rate</span>
                    <span className="text-lg font-bold text-green-600">
                      {stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${stats.total > 0 ? (stats.passed / stats.total) * 100 : 0}%` }}
                    ></div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
                      <div className="text-xs text-muted-foreground">Passed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
                      <div className="text-xs text-muted-foreground">Failed</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Phase Distribution</CardTitle>
                <CardDescription>
                  QC gates by construction phase
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {['Structure', 'MEP', 'Finishing'].map((phase) => {
                    const phaseGates = qcGates.filter(gate => gate.phase === phase);
                    const phaseCount = phaseGates.length;
                    const phasePassed = phaseGates.filter(gate => gate.status === 'passed').length;
                    
                    return (
                      <div key={phase} className="flex justify-between items-center p-3 border rounded">
                        <div>
                          <p className="font-medium">{phase}</p>
                          <p className="text-xs text-muted-foreground">
                            {phasePassed}/{phaseCount} passed
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">{phaseCount} gates</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Recent Completed Inspections</CardTitle>
              <CardDescription>
                Latest completed QC inspections and reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Gate</TableHead>
                    <TableHead>Inspector</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {qcGates
                    .filter(gate => gate.status === 'passed' || gate.status === 'failed')
                    .sort((a, b) => new Date(b.completed_date || b.updated_at).getTime() - new Date(a.completed_date || a.updated_at).getTime())
                    .slice(0, 5)
                    .map((gate) => (
                      <TableRow key={gate.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{gate.gate_name}</p>
                            <p className="text-xs text-muted-foreground">{gate.location}</p>
                          </div>
                        </TableCell>
                        <TableCell>{gate.assigned_inspector}</TableCell>
                        <TableCell>
                          {format(new Date(gate.completed_date || gate.updated_at), 'dd MMM yyyy HH:mm')}
                        </TableCell>
                        <TableCell>{getStatusBadge(gate.status)}</TableCell>
                        <TableCell>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleViewReport(gate)}
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            View Report
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* QC Gate Inspection Dialog */}
      <QCGateDialog
        gate={selectedGate}
        isOpen={isInspectionDialogOpen}
        onClose={() => setIsInspectionDialogOpen(false)}
        onUpdate={handleUpdateGate}
      />

      {/* QC Report Dialog */}
      <QCReportDialog
        gate={selectedGate}
        isOpen={isReportDialogOpen}
        onClose={() => setIsReportDialogOpen(false)}
      />
    </div>
  );
}