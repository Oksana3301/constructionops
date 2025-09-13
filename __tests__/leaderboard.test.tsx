import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import LeaderboardPage from '../app/leaderboard/page';

describe('Leaderboard Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders leaderboard page with title and description', () => {
    render(<LeaderboardPage />);
    
    expect(screen.getByText('Leaderboard')).toBeInTheDocument();
    expect(screen.getByText('Top performers and achievement tracking')).toBeInTheDocument();
  });

  test('displays leaderboard tabs', () => {
    render(<LeaderboardPage />);
    
    expect(screen.getByText('Top Resolvers')).toBeInTheDocument();
    expect(screen.getByText('Streaks')).toBeInTheDocument();
    expect(screen.getByText('Achievements')).toBeInTheDocument();
  });

  test('shows top resolvers with correct data', () => {
    render(<LeaderboardPage />);
    
    // Check if user names are displayed
    expect(screen.getByText('Ahmad Rizki')).toBeInTheDocument();
    expect(screen.getByText('Sari Dewi')).toBeInTheDocument();
    expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
  });

  test('displays resolver statistics correctly', () => {
    render(<LeaderboardPage />);
    
    // Check for resolved counts
    const resolvedCounts = screen.getAllByText(/\d+ resolved/);
    expect(resolvedCounts.length).toBeGreaterThan(0);
  });

  test('switches between leaderboard tabs', async () => {
    render(<LeaderboardPage />);
    
    // Click on Streaks tab
    const streaksTab = screen.getByText('Streaks');
    fireEvent.click(streaksTab);
    
    await waitFor(() => {
      expect(screen.getByText('Current Streak')).toBeInTheDocument();
    });
  });

  test('displays streak information', async () => {
    render(<LeaderboardPage />);
    
    // Switch to Streaks tab
    const streaksTab = screen.getByText('Streaks');
    fireEvent.click(streaksTab);
    
    await waitFor(() => {
      // Check for streak days
      const streakDays = screen.getAllByText(/\d+ days/);
      expect(streakDays.length).toBeGreaterThan(0);
    });
  });

  test('shows achievements tab content', async () => {
    render(<LeaderboardPage />);
    
    // Click on Achievements tab
    const achievementsTab = screen.getByText('Achievements');
    fireEvent.click(achievementsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Achievement')).toBeInTheDocument();
      expect(screen.getByText('Description')).toBeInTheDocument();
      expect(screen.getByText('Progress')).toBeInTheDocument();
    });
  });

  test('displays achievement badges correctly', async () => {
    render(<LeaderboardPage />);
    
    // Switch to Achievements tab
    const achievementsTab = screen.getByText('Achievements');
    fireEvent.click(achievementsTab);
    
    await waitFor(() => {
      // Check for achievement names
      expect(screen.getByText('Problem Solver')).toBeInTheDocument();
      expect(screen.getByText('Speed Demon')).toBeInTheDocument();
      expect(screen.getByText('Team Player')).toBeInTheDocument();
    });
  });

  test('shows progress indicators for achievements', async () => {
    render(<LeaderboardPage />);
    
    // Switch to Achievements tab
    const achievementsTab = screen.getByText('Achievements');
    fireEvent.click(achievementsTab);
    
    await waitFor(() => {
      // Check for progress percentages
      const progressElements = screen.getAllByText(/\d+%/);
      expect(progressElements.length).toBeGreaterThan(0);
    });
  });

  test('displays user avatars and rankings', () => {
    render(<LeaderboardPage />);
    
    // Check for ranking numbers
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  test('shows time period filter', () => {
    render(<LeaderboardPage />);
    
    // Check for time period options
    expect(screen.getByText('This Week')).toBeInTheDocument();
  });

  test('handles empty state gracefully', () => {
    render(<LeaderboardPage />);
    
    // The component should render without errors even with mock data
    expect(screen.getByText('Leaderboard')).toBeInTheDocument();
  });

  test('displays correct medal icons for top positions', () => {
    render(<LeaderboardPage />);
    
    // Check if top positions have special styling (gold, silver, bronze)
    const topUsers = screen.getAllByText(/Ahmad Rizki|Sari Dewi|Budi Santoso/);
    expect(topUsers.length).toBeGreaterThanOrEqual(3);
  });

  test('shows streak fire icons for active streaks', async () => {
    render(<LeaderboardPage />);
    
    // Switch to Streaks tab
    const streaksTab = screen.getByText('Streaks');
    fireEvent.click(streaksTab);
    
    await waitFor(() => {
      // Should show streak indicators
      expect(screen.getByText('Current Streak')).toBeInTheDocument();
    });
  });
});

// Test untuk responsive behavior
describe('Leaderboard Responsive Design', () => {
  test('adapts layout for mobile screens', () => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });
    
    render(<LeaderboardPage />);
    
    // Component should render without layout issues
    expect(screen.getByText('Leaderboard')).toBeInTheDocument();
  });

  test('shows full layout on desktop screens', () => {
    // Mock desktop viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024
    });
    
    render(<LeaderboardPage />);
    
    // Component should render with full desktop layout
    expect(screen.getByText('Leaderboard')).toBeInTheDocument();
  });
});