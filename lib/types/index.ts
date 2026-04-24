/**
 * Type definitions for the Event Scraper Agent
 */

export interface ScraperConfig {
  sources: SourceConfig[];
  outputPath: string;
  githubRepo: string;
  maxRetries: number;
  timeout: number;
}

export interface SourceConfig {
  name: string;
  url: string;
  selector?: string;
  headers?: Record<string, string>;
}

export interface ScraperResult {
  success: boolean;
  message: string;
  stats?: ScraperStats;
  error?: string;
  timestamp: string;
}

export interface ScraperStats {
  scraped: number;
  transformed: number;
  deduplicated: number;
  duration: string;
  sources: SourceStats[];
}

export interface SourceStats {
  source: string;
  scraped: number;
  transformed: number;
  images: number;
  errors: number;
}

export interface BlobUploadResult {
  url: string;
  contentType: string;
  size: number;
}

export interface GitHubFile {
  sha: string;
  content: string;
  path: string;
}

export type EventCategory =
  | 'Música'
  | 'Teatro'
  | 'Danza'
  | 'Arte'
  | 'Cine'
  | 'Gastronomía'
  | 'Deportes'
  | 'Club'
  | 'Fiesta'
  | 'Conferencia'
  | 'Taller'
  | 'Otro';
