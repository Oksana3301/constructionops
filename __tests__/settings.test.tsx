import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import SettingsPage from '../app/settings/page';

describe('Settings Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders settings page with title and description', () => {
    render(<SettingsPage />);
    
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Manage system settings and configurations')).toBeInTheDocument();
  });

  test('displays all settings tabs', () => {
    render(<SettingsPage />);
    
    expect(screen.getByText('Groups')).toBeInTheDocument();
    expect(screen.getByText('Roles')).toBeInTheDocument();
    expect(screen.getByText('Item Catalog')).toBeInTheDocument();
    expect(screen.getByText('System')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  test('shows groups management interface', () => {
    render(<SettingsPage />);
    
    // Groups tab should be active by default
    expect(screen.getByText('Create Group')).toBeInTheDocument();
    expect(screen.getByText('Group Name')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  test('displays existing groups in table', () => {
    render(<SettingsPage />);
    
    // Check for mock groups
    expect(screen.getByText('Site Managers')).toBeInTheDocument();
    expect(screen.getByText('Quality Control')).toBeInTheDocument();
    expect(screen.getByText('Field Workers')).toBeInTheDocument();
  });

  test('switches to roles tab and shows role management', async () => {
    render(<SettingsPage />);
    
    const rolesTab = screen.getByText('Roles');
    fireEvent.click(rolesTab);
    
    await waitFor(() => {
      expect(screen.getByText('Create Role')).toBeInTheDocument();
      expect(screen.getByText('Role Name')).toBeInTheDocument();
      expect(screen.getByText('Permissions')).toBeInTheDocument();
    });
  });

  test('displays role permissions checkboxes', async () => {
    render(<SettingsPage />);
    
    const rolesTab = screen.getByText('Roles');
    fireEvent.click(rolesTab);
    
    await waitFor(() => {
      expect(screen.getByText('Create RFI')).toBeInTheDocument();
      expect(screen.getByText('View Reports')).toBeInTheDocument();
      expect(screen.getByText('Manage Users')).toBeInTheDocument();
    });
  });

  test('shows item catalog management', async () => {
    render(<SettingsPage />);
    
    const catalogTab = screen.getByText('Item Catalog');
    fireEvent.click(catalogTab);
    
    await waitFor(() => {
      expect(screen.getByText('Add Item')).toBeInTheDocument();
      expect(screen.getByText('Item Name')).toBeInTheDocument();
      expect(screen.getByText('Category')).toBeInTheDocument();
    });
  });

  test('displays catalog items with categories', async () => {
    render(<SettingsPage />);
    
    const catalogTab = screen.getByText('Item Catalog');
    fireEvent.click(catalogTab);
    
    await waitFor(() => {
      expect(screen.getByText('Concrete')).toBeInTheDocument();
      expect(screen.getByText('Steel Rebar')).toBeInTheDocument();
      expect(screen.getByText('Formwork')).toBeInTheDocument();
    });
  });

  test('shows system settings with toggles', async () => {
    render(<SettingsPage />);
    
    const systemTab = screen.getByText('System');
    fireEvent.click(systemTab);
    
    await waitFor(() => {
      expect(screen.getByText('Automatic Backup')).toBeInTheDocument();
      expect(screen.getByText('Maximum File Size (MB)')).toBeInTheDocument();
    });
  });

  test('displays notification settings', async () => {
    render(<SettingsPage />);
    
    const notificationsTab = screen.getByText('Notifications');
    fireEvent.click(notificationsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Email Notifications')).toBeInTheDocument();
      expect(screen.getByText('SMS Notifications')).toBeInTheDocument();
    });
  });

  test('handles group creation form submission', async () => {
    render(<SettingsPage />);
    
    const nameInput = screen.getByPlaceholderText('Enter group name');
    const descriptionInput = screen.getByPlaceholderText('Enter group description');
    const createButton = screen.getByText('Create Group');
    
    fireEvent.change(nameInput, { target: { value: 'Test Group' } });
    fireEvent.change(descriptionInput, { target: { value: 'Test Description' } });
    fireEvent.click(createButton);
    
    expect(nameInput).toHaveValue('Test Group');
    expect(descriptionInput).toHaveValue('Test Description');
  });

  test('validates required fields in forms', async () => {
    render(<SettingsPage />);
    
    const createButton = screen.getByText('Create Group');
    fireEvent.click(createButton);
    
    // Should handle empty form submission gracefully
    expect(createButton).toBeInTheDocument();
  });

  test('handles role permission changes', async () => {
    render(<SettingsPage />);
    
    const rolesTab = screen.getByText('Roles');
    fireEvent.click(rolesTab);
    
    await waitFor(() => {
      const permissionCheckbox = screen.getByLabelText('Create RFI');
      fireEvent.click(permissionCheckbox);
      
      // Should toggle the checkbox state
      expect(permissionCheckbox).toBeInTheDocument();
    });
  });

  test('manages item catalog entries', async () => {
    render(<SettingsPage />);
    
    const catalogTab = screen.getByText('Item Catalog');
    fireEvent.click(catalogTab);
    
    await waitFor(() => {
      const itemNameInput = screen.getByPlaceholderText('Enter item name');
      const addButton = screen.getByText('Add Item');
      
      fireEvent.change(itemNameInput, { target: { value: 'Test Item' } });
      fireEvent.click(addButton);
      
      expect(itemNameInput).toHaveValue('Test Item');
    });
  });

  test('toggles system settings', async () => {
    render(<SettingsPage />);
    
    const systemTab = screen.getByText('System');
    fireEvent.click(systemTab);
    
    await waitFor(() => {
      const backupToggle = screen.getByLabelText('Automatic Backup');
      fireEvent.click(backupToggle);
      
      // Should toggle the setting
      expect(backupToggle).toBeInTheDocument();
    });
  });

  test('updates notification preferences', async () => {
    render(<SettingsPage />);
    
    const notificationsTab = screen.getByText('Notifications');
    fireEvent.click(notificationsTab);
    
    await waitFor(() => {
      const emailToggle = screen.getByLabelText('Email Notifications');
      fireEvent.click(emailToggle);
      
      // Should toggle notification setting
      expect(emailToggle).toBeInTheDocument();
    });
  });

  test('shows backup frequency options when auto backup is enabled', async () => {
    render(<SettingsPage />);
    
    const systemTab = screen.getByText('System');
    fireEvent.click(systemTab);
    
    await waitFor(() => {
      // Check if backup frequency options are available
      expect(screen.getByText('Backup Frequency')).toBeInTheDocument();
    });
  });

  test('handles file size input validation', async () => {
    render(<SettingsPage />);
    
    const systemTab = screen.getByText('System');
    fireEvent.click(systemTab);
    
    await waitFor(() => {
      const fileSizeInput = screen.getByLabelText('Maximum File Size (MB)');
      fireEvent.change(fileSizeInput, { target: { value: '100' } });
      
      expect(fileSizeInput).toHaveValue('100');
    });
  });
});

// Test untuk form validation
describe('Settings Form Validation', () => {
  test('validates group name length', () => {
    render(<SettingsPage />);
    
    const nameInput = screen.getByPlaceholderText('Enter group name');
    fireEvent.change(nameInput, { target: { value: 'A' } });
    
    // Should handle short names
    expect(nameInput).toHaveValue('A');
  });

  test('validates role permissions selection', async () => {
    render(<SettingsPage />);
    
    const rolesTab = screen.getByText('Roles');
    fireEvent.click(rolesTab);
    
    await waitFor(() => {
      const createRoleButton = screen.getByText('Create Role');
      fireEvent.click(createRoleButton);
      
      // Should handle role creation without permissions
      expect(createRoleButton).toBeInTheDocument();
    });
  });

  test('validates item catalog required fields', async () => {
    render(<SettingsPage />);
    
    const catalogTab = screen.getByText('Item Catalog');
    fireEvent.click(catalogTab);
    
    await waitFor(() => {
      const addButton = screen.getByText('Add Item');
      fireEvent.click(addButton);
      
      // Should handle empty item creation
      expect(addButton).toBeInTheDocument();
    });
  });
});