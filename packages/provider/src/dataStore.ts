import {
  CaseStudy,
  TeamMember,
  BlogArticle,
} from './types';

/**
 * Data store interface for the Kainos Website Content API
 * This abstraction allows production code to be independent of test setup
 */
export interface StoredContent {
  id: string;
  type: 'case-study' | 'team-member' | 'blog-article';
  data: CaseStudy | TeamMember | BlogArticle;
}

export interface DataStore {
  get(id: string): StoredContent | undefined;
  set(id: string, content: StoredContent): void;
  clear(): void;
}

/**
 * In-memory data store implementation
 * In production, this would be replaced with a database connection
 */
export class InMemoryDataStore implements DataStore {
  private content: Map<string, StoredContent> = new Map();

  get(id: string): StoredContent | undefined {
    return this.content.get(id);
  }

  set(id: string, content: StoredContent): void {
    this.content.set(id, content);
  }

  clear(): void {
    this.content.clear();
  }
}
