/**
 * Consumer-owned types for the Kainos Website Content API
 * 
 * These types represent the consumer's expectations of the API contract.
 * They are intentionally separate from the provider's types to ensure
 * contract drift is detected: if the provider changes types without
 * updating the contract, the consumer's assumptions will be violated.
 */

export interface CaseStudy {
  id: string;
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
  id: string;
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
  id: string;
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
}
