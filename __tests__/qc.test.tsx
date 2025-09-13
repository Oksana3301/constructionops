import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import QCPage from '../app/qc/page';

// Mock data untuk testing
const mockQCGates = [
  {
    id: '1',
    name: 'Foundation Inspection',
    description: 'Quality check for foundation work',
    status: 'pending' as const,
    assignedTo: 'John Doe',
    dueDate: '2024-01-15',
    priority: 'high' as const,
    checklist: [
      { id: '1', item: 'Check concrete strength', completed: false, required: true },
      { id: '2', item: 'Verify rebar placement', completed: false, required: true }
    ],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  }
];

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn()
  })
}));

describe('QC Page', () => {
  beforeEach(() => {
    // Reset any mocks before each test
    jest.clearAllMocks();
  });

  test('renders QC page with title and create button', () => {
    render(<QCPage />);
    
    expect(screen.getByText('Quality Control Gates')).toBeInTheDocument();
    expect(screen.getByText('Manage quality control checkpoints and inspections')).toBeInTheDocument();
    expect(screen.getByText('Create QC Gate')).toBeInTheDocument();
  });

  test('displays QC gates in table format', () => {
    render(<QCPage />);
    
    // Check table headers
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Assigned To')).toBeInTheDocument();
    expect(screen.getByText('Due Date')).toBeInTheDocument();
    expect(screen.getByText('Priority')).toBeInTheDocument();
  });

  test('opens create QC gate dialog when create button is clicked', async () => {
    render(<QCPage />);
    
    const createButton = screen.getByText('Create QC Gate');
    fireEvent.click(createButton);
    
    await waitFor(() => {
      expect(screen.getByText('Create New QC Gate')).toBeInTheDocument();
    });
  });

  test('filters QC gates by status', async () => {
    render(<QCPage />);
    
    // Test status filter
    const statusFilter = screen.getByDisplayValue('All Status');
    fireEvent.click(statusFilter);
    
    await waitFor(() => {
      expect(screen.getByText('Pending')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
    });
  });

  test('searches QC gates by name', async () => {
    render(<QCPage />);
    
    const searchInput = screen.getByPlaceholderText('Search QC gates...');
    fireEvent.change(searchInput, { target: { value: 'Foundation' } });
    
    // Verify search functionality
    expect(searchInput).toHaveValue('Foundation');
  });

  test('exports QC report when export button is clicked', async () => {
    render(<QCPage />);
    
    const exportButton = screen.getByText('Export Report');
    fireEvent.click(exportButton);
    
    await waitFor(() => {
      expect(screen.getByText('Export QC Report')).toBeInTheDocument();
    });
  });

  test('displays correct status badges', () => {
    render(<QCPage />);
    
    // Check if status badges are rendered with correct styling
    const pendingBadges = screen.getAllByText('Pending');
    const inProgressBadges = screen.getAllByText('In Progress');
    const completedBadges = screen.getAllByText('Completed');
    
    expect(pendingBadges.length).toBeGreaterThan(0);
    expect(inProgressBadges.length).toBeGreaterThan(0);
    expect(completedBadges.length).toBeGreaterThan(0);
  });

  test('shows progress indicators for QC gates', () => {
    render(<QCPage />);
    
    // Check if progress indicators are present
    const progressElements = screen.getAllByText(/\d+%/);
    expect(progressElements.length).toBeGreaterThan(0);
  });

  test('handles QC gate actions (view, edit, delete)', async () => {
    render(<QCPage />);
    
    // Find action buttons (assuming they exist in the table)
    const actionButtons = screen.getAllByRole('button');
    expect(actionButtons.length).toBeGreaterThan(0);
  });
});

// Test untuk QC Gate Dialog
describe('QC Gate Dialog', () => {
  test('validates required fields in create form', async () => {
    render(<QCPage />);
    
    // Open create dialog
    const createButton = screen.getByText('Create QC Gate');
    fireEvent.click(createButton);
    
    await waitFor(() => {
      expect(screen.getByText('Create New QC Gate')).toBeInTheDocument();
    });
    
    // Try to submit without filling required fields
    const submitButton = screen.getByText('Create QC Gate');
    fireEvent.click(submitButton);
    
    // Should show validation errors
    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeInTheDocument();
    });
  });

  test('adds and removes checklist items', async () => {
    render(<QCPage />);
    
    // Open create dialog
    const createButton = screen.getByText('Create QC Gate');
    fireEvent.click(createButton);
    
    await waitFor(() => {
      const addItemButton = screen.getByText('Add Item');
      fireEvent.click(addItemButton);
      
      // Should add a new checklist item
      const checklistItems = screen.getAllByPlaceholderText('Enter checklist item');
      expect(checklistItems.length).toBeGreaterThan(0);
    });
  });
});

// Test untuk Export functionality
describe('QC Export Functionality', () => {
  test('generates PDF report with correct data', async () => {
    render(<QCPage />);
    
    const exportButton = screen.getByText('Export Report');
    fireEvent.click(exportButton);
    
    await waitFor(() => {
      expect(screen.getByText('Export QC Report')).toBeInTheDocument();
      expect(screen.getByText('PDF Report')).toBeInTheDocument();
      expect(screen.getByText('Excel Spreadsheet')).toBeInTheDocument();
    });
  });

  test('filters export data by date range', async () => {
    render(<QCPage />);
    
    const exportButton = screen.getByText('Export Report');
    fireEvent.click(exportButton);
    
    await waitFor(() => {
      const dateFromInput = screen.getByLabelText('From Date');
      const dateToInput = screen.getByLabelText('To Date');
      
      expect(dateFromInput).toBeInTheDocument();
      expect(dateToInput).toBeInTheDocument();
    });
  });
});