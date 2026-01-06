export enum Status {
  Approved = 'Approved',
  Pending = 'Pending',
  Rejected = 'Rejected',
  Missing = 'Missing'
}

export interface SiteStats {
  site: string;
  totalUploads: number;
  pending: number;
  missing: number;
  completionRate: number;
}

export interface Report {
  id: string;
  site: string;
  date: string; // ISO date string
  uploader: string;
  reportUrl: string;
  status: Status;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill?: string;
}