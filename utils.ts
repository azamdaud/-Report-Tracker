import { Report, Status } from './types';

export const parseCSV = (text: string): Report[] => {
  const lines = text.split('\n').filter(l => l.trim());
  // Assume first row is header, skip it
  const dataLines = lines.slice(1);
  
  return dataLines.map((line, index) => {
    // Simple split by comma. 
    // Note: This assumes values do not contain commas. 
    // For robust CSV parsing (handling quoted strings), a library like PapaParse is recommended.
    const cols = line.split(',').map(c => c.trim());
    
    // Map columns to Report interface based on template order:
    // id, site, date, uploader, reportUrl, status
    return {
      id: cols[0] || `csv-${index}`,
      site: cols[1] || 'Unknown',
      date: cols[2] || new Date().toISOString().split('T')[0],
      uploader: cols[3] || 'Unknown',
      reportUrl: cols[4] || '#',
      status: (Object.values(Status).includes(cols[5] as Status) ? cols[5] as Status : Status.Missing)
    };
  });
};