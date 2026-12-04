import {
  CaseStudy,
  TeamMember,
  BlogArticle,
} from '../src/types';
import { DataStore } from '../src/dataStore';

/**
 * Test state management for Pact provider verification
 * Initializes test data for each contract state without polluting production code
 */
export class TestStateManager {
  constructor(private dataStore: DataStore) {}

  /**
   * Load test data based on provider state description
   * Clears previous state first to ensure a clean slate for each interaction
   */
  loadState(state: string): void {
    this.clear();
    
    switch (state) {
      case 'a case study with ID case-study-001 exists':
        this.setupCaseStudy();
        break;

      case 'a team member with ID team-001 exists':
        this.setupTeamMember();
        break;

      case 'a blog article with ID blog-001 exists':
        this.setupBlogArticle();
        break;

      case 'case study creation is allowed':
      case 'team member creation is allowed':
      case 'blog article creation is allowed':
        // Creation states don't require pre-existing data
        break;

      case 'no content exists with ID non-existent-id':
        // Already cleared above, nothing to set up
        break;

      default:
        break;
    }
  }

  /**
   * Clear all test data
   */
  clear(): void {
    this.dataStore.clear();
  }

  private setupCaseStudy(): void {
    const id = 'case-study-001';
    const caseStudy: CaseStudy = {
      id,
      title: 'Digital Transformation for Retail Client',
      client: 'Major Retail Chain',
      industry: 'Retail',
      description: 'Modernized legacy POS system to cloud-based e-commerce platform',
      technologies: ['AWS', 'TypeScript', 'React', 'Node.js'],
      outcome: 'Increased online sales by 150%, reduced system downtime by 95%',
      publishedDate: '2024-01-15',
      lastUpdated: new Date().toISOString(),
    };
    this.dataStore.set(id, { id, type: 'case-study', data: caseStudy });
  }

  private setupTeamMember(): void {
    const id = 'team-001';
    const teamMember: TeamMember = {
      id,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'Senior Software Architect',
      department: 'Engineering',
      bio: 'Expert in cloud architecture and system design with 12 years of experience',
      email: 'sarah.johnson@kainos.com',
      publishedDate: '2024-01-10',
      lastUpdated: new Date().toISOString(),
    };
    this.dataStore.set(id, { id, type: 'team-member', data: teamMember });
  }

  private setupBlogArticle(): void {
    const id = 'blog-001';
    const article: BlogArticle = {
      id,
      title: 'Best Practices in Contract Testing',
      author: 'Mike Chen',
      category: 'QA',
      content: 'Contract testing enables teams to verify API compatibility without full end-to-end tests...',
      tags: ['testing', 'contracts', 'pact', 'qa'],
      publishedDate: '2024-02-01',
      lastUpdated: new Date().toISOString(),
    };
    this.dataStore.set(id, { id, type: 'blog-article', data: article });
  }
}
