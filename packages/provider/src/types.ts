// Kainos Website Portfolio & Case Studies API Data Types
// These types represent content models for the Kainos marketing website

export interface CaseStudy {
  id?: string;
  title: string;
  client: string;
  industry: string;
  description: string;
  technologies: string[];
  outcome: string;
  publishedDate: string; // ISO 8601 date
  lastUpdated: string; // ISO 8601 datetime
}

export interface TeamMember {
  id?: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  bio: string;
  email: string;
  publishedDate: string; // ISO 8601 date
  lastUpdated: string; // ISO 8601 datetime
}

export interface BlogArticle {
  id?: string;
  title: string;
  author: string;
  category: string;
  content: string;
  tags: string[];
  publishedDate: string; // ISO 8601 date
  lastUpdated: string; // ISO 8601 datetime
}

export type ContentItem = CaseStudy | TeamMember | BlogArticle;

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}
