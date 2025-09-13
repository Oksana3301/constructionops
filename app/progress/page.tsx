"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, CheckCircle, XCircle, MessageSquare, Calendar, User, Camera, Filter } from "lucide-react";
import { format } from "date-fns";

// Types untuk Progress Management
interface ProgressEntry {
  id: string;
  task_name: string;
  location: string;
  submitted_by: string;
  submitted_at: string;
  status: 'pending' | 'acknowledged' | 'revision_required';
  progress_percentage: number;
  description: string;
  photos: string[];
  ack_by?: string;
  ack_at?: string;
  revision_notes?: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
}

// Mock data untuk Progress Entries
const mockProgressEntries: ProgressEntry[] = [
  {
    id: "prog-001",
    task_name: "Pengecoran Lantai 2",
    location: "Blok A - Lantai 2",
    submitted_by: "Ahmad Mandor",
    submitted_at: "2024-01-15T08:30:00Z",
    status: "pending",
    progress_percentage: 75,
    description: "Pengecoran lantai 2 blok A sudah mencapai 75%. Perlu pengecekan kualitas beton.",
    photos: ["/progress/prog-001-1.jpg", "/progress/prog-001-2.jpg"],
    priority: "high",
    category: "Struktur"
  },
  {
    id: "prog-002",
    task_name: "Pemasangan Dinding Partisi",
    location: "Blok B - Lantai 1",
    submitted_by: "Budi Tukang",
    submitted_at: "2024-01-15T10:15:00Z",
    status: "acknowledged",
    progress_percentage: 60,
    description: "Pemasangan dinding partisi ruang meeting sudah 60% selesai.",
    photos: ["/progress/prog-002-1.jpg"],
    ack_by: "Project Manager",
    ack_at: "2024-01-15T11:00:00Z",
    priority: "medium",
    category: "Arsitektur"
  },
  {
    id: "prog-003",
    task_name: "Instalasi Listrik",
    location: "Blok A - Lantai 1",
    submitted_by: "Eko Listrik",
    submitted_at: "2024-01-14T16:45:00Z",
    status: "revision_required",
    progress_percentage: 40,
    description: "Instalasi kabel listrik untuk ruang server.",
    photos: ["/progress/prog-003-1.jpg", "/progress/prog-003-2.jpg", "/progress/prog-003-3.jpg"],
    revision_notes: "Kabel tidak sesuai spesifikasi. Gunakan kabel NYA 2.5mm.",
    priority: "high",
    category: "MEP"
  }
];

function PhotoLightbox({ photos, isOpen, onClose }: {
  photos: string[];
  isOpen: boolean;
  onClose: () => void;
}) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Progress Photos ({currentPhotoIndex + 1} of {photos.length})</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
            <Camera className="h-16 w-16 text-gray-400" />
            <span className="absolute bottom-2 right-2 text-sm text-gray-500">
              {photos[currentPhotoIndex]}
            </span>
          </div>
          {photos.length > 1 && (
            <div className="flex space-x-2">
              {photos.map((_, index) => (
                <Button
                  key={index}
                  variant={index === currentPhotoIndex ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPhotoIndex(index)}
                >
                  {index + 1}
                </Button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AckReviseDialog({ entry, isOpen, onClose, onSubmit }: {
  entry: ProgressEntry;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (action: 'acknowledge' | 'revise', notes?: string) => void;
}) {
  const [action, setAction] = useState<'acknowledge' | 'revise'>('acknowledge');
  const [notes, setNotes] = useState('');

  const handleSubmit = () => {
    onSubmit(action, notes);
    setNotes('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review Progress: {entry.task_name}</DialogTitle>
          <DialogDescription>
            Location: {entry.location} | Progress: {entry.progress_percentage}%
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Action</label>
            <Select value={action} onValueChange={(value: 'acknowledge' | 'revise') => setAction(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="acknowledge">Acknowledge Progress</SelectItem>
                <SelectItem value="revise">Request Revision</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {action === 'acknowledge' ? 'Acknowledgment Notes (Optional)' : 'Revision Notes (Required)'}
            </label>
            <Textarea
              placeholder={action === 'acknowledge' 
                ? "Add any comments about the progress..."
                : "Specify what needs to be revised..."}
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={action === 'revise' && !notes.trim()}
              className={action === 'acknowledge' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {action === 'acknowledge' ? 'Acknowledge' : 'Request Revision'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ProgressPage() {
  const [progressEntries, setProgressEntries] = useState(mockProgressEntries);
  const [selectedEntry, setSelectedEntry] = useState<ProgressEntry | null>(null);
  const [lightboxPhotos, setLightboxPhotos] = useState<string[]>([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isAckDialogOpen, setIsAckDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    priority: 'all',
    search: ''
  });

  const handleViewPhotos = (photos: string[]) => {
    setLightboxPhotos(photos);
    setIsLightboxOpen(true);
  };

  const handleAckRevise = (entry: ProgressEntry) => {
    setSelectedEntry(entry);
    setIsAckDialogOpen(true);
  };

  const handleSubmitAckRevise = (action: 'acknowledge' | 'revise', notes?: string) => {
    if (!selectedEntry) return;

    const updatedEntries = progressEntries.map(entry => {
      if (entry.id === selectedEntry.id) {
        if (action === 'acknowledge') {
          return {
            ...entry,
            status: 'acknowledged' as const,
            ack_by: 'Current User',
            ack_at: new Date().toISOString()
          };
        } else {
          return {
            ...entry,
            status: 'revision_required' as const,
            revision_notes: notes
          };
        }
      }
      return entry;
    });

    setProgressEntries(updatedEntries);
  };

  const getStatusBadge = (status: ProgressEntry['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending Review</Badge>;
      case 'acknowledged':
        return <Badge variant="default" className="bg-green-600">Acknowledged</Badge>;
      case 'revision_required':
        return <Badge variant="destructive">Revision Required</Badge>;
    }
  };

  const getPriorityBadge = (priority: ProgressEntry['priority']) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
    }
  };

  const filteredEntries = progressEntries.filter(entry => {
    if (filters.status !== 'all' && entry.status !== filters.status) return false;
    if (filters.category !== 'all' && entry.category !== filters.category) return false;
    if (filters.priority !== 'all' && entry.priority !== filters.priority) return false;
    if (filters.search && !entry.task_name.toLowerCase().includes(filters.search.toLowerCase()) &&
        !entry.location.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress Management</h1>
          <p className="text-muted-foreground">
            Track and review construction progress submissions
          </p>
        </div>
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
                placeholder="Search task or location..."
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
                  <SelectItem value="pending">Pending Review</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="revision_required">Revision Required</SelectItem>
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
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Table */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Submissions ({filteredEntries.length})</CardTitle>
          <CardDescription>
            Review and acknowledge progress submissions from field teams
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task & Location</TableHead>
                <TableHead>Submitted By</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Photos</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{entry.task_name}</div>
                      <div className="text-sm text-muted-foreground">{entry.location}</div>
                      <div className="text-sm text-muted-foreground">{entry.category}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <div>
                        <div className="font-medium">{entry.submitted_by}</div>
                        <div className="text-sm text-muted-foreground">
                          {format(new Date(entry.submitted_at), 'dd MMM yyyy HH:mm')}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">{entry.progress_percentage}%</div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${entry.progress_percentage}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(entry.status)}</TableCell>
                  <TableCell>{getPriorityBadge(entry.priority)}</TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewPhotos(entry.photos)}
                      className="flex items-center gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      {entry.photos.length} Photos
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {entry.status === 'pending' && (
                        <Button
                          size="sm"
                          onClick={() => handleAckRevise(entry)}
                          className="flex items-center gap-2"
                        >
                          <MessageSquare className="h-4 w-4" />
                          Review
                        </Button>
                      )}
                      {entry.status === 'acknowledged' && entry.ack_by && (
                        <div className="text-sm text-green-600">
                          <div className="flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" />
                            Acked by {entry.ack_by}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(entry.ack_at!), 'dd MMM HH:mm')}
                          </div>
                        </div>
                      )}
                      {entry.status === 'revision_required' && (
                        <div className="text-sm text-red-600">
                          <div className="flex items-center gap-1">
                            <XCircle className="h-4 w-4" />
                            Revision Required
                          </div>
                          {entry.revision_notes && (
                            <div className="text-xs text-muted-foreground max-w-32 truncate">
                              {entry.revision_notes}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Photo Lightbox */}
      <PhotoLightbox
        photos={lightboxPhotos}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
      />

      {/* Acknowledge/Revise Dialog */}
      {selectedEntry && (
        <AckReviseDialog
          entry={selectedEntry}
          isOpen={isAckDialogOpen}
          onClose={() => setIsAckDialogOpen(false)}
          onSubmit={handleSubmitAckRevise}
        />
      )}
    </div>
  );
}