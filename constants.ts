import { Report, Status, SiteStats } from './types';

export const SITE_NAMES = ['Site A', 'Site B', 'Site C', 'Site D', 'Site E'];

// Helper to generate dates relative to today
const daysAgo = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
};

export const MOCK_REPORTS: Report[] = [
  // Site A
  { id: '1', site: 'Site A', date: daysAgo(0), uploader: 'J. Smith', reportUrl: '#', status: Status.Approved },
  { id: '2', site: 'Site A', date: daysAgo(1), uploader: 'J. Smith', reportUrl: '#', status: Status.Approved },
  { id: '3', site: 'Site A', date: daysAgo(4), uploader: 'M. Doe', reportUrl: '#', status: Status.Pending }, // Late Pending

  // Site B
  { id: '4', site: 'Site B', date: daysAgo(0), uploader: 'A. Johnson', reportUrl: '#', status: Status.Pending },
  { id: '5', site: 'Site B', date: daysAgo(2), uploader: 'A. Johnson', reportUrl: '#', status: Status.Rejected },

  // Site C (High performer)
  { id: '6', site: 'Site C', date: daysAgo(1), uploader: 'R. Roe', reportUrl: '#', status: Status.Approved },
  { id: '7', site: 'Site C', date: daysAgo(5), uploader: 'R. Roe', reportUrl: '#', status: Status.Approved },
  { id: '8', site: 'Site C', date: daysAgo(10), uploader: 'R. Roe', reportUrl: '#', status: Status.Approved },

  // Site D (Missing data usually)
  { id: '9', site: 'Site D', date: daysAgo(1), uploader: 'Unknown', reportUrl: '#', status: Status.Missing },
  
  // Site E
  { id: '10', site: 'Site E', date: daysAgo(0), uploader: 'K. West', reportUrl: '#', status: Status.Pending },
  { id: '11', site: 'Site E', date: daysAgo(4), uploader: 'K. West', reportUrl: '#', status: Status.Pending }, // Late Pending
  { id: '12', site: 'Site E', date: daysAgo(15), uploader: 'K. West', reportUrl: '#', status: Status.Approved },
];

export const STATUS_COLORS = {
  [Status.Approved]: '#00C853', // Bright Green
  [Status.Pending]: '#FFD600',  // Amber/Yellow
  [Status.Rejected]: '#FF1744', // Neon Red
  [Status.Missing]: '#FF1744',  // Neon Red
};