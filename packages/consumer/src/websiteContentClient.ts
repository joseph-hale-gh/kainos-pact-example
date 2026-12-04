import axios, { AxiosInstance } from 'axios';
import {
  CaseStudy,
  TeamMember,
  BlogArticle,
  ApiResponse,
} from '../../provider/src/types';

/**
 * WebsiteContentClient provides methods to interact with the Kainos website content API.
 * This client is used by frontend/marketing applications to fetch and manage website content.
 */
export class WebsiteContentClient {
  private client: AxiosInstance;

  constructor(baseUrl: string) {
    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async publishCaseStudy(data: Omit<CaseStudy, 'id' | 'lastUpdated'>): Promise<CaseStudy> {
    try {
      const response = await this.client.post<ApiResponse<CaseStudy>>('/content/case-study', data);
      if (!response.data.success || !response.data.data) {
        throw new Error('Failed to publish case study');
      }
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(`Case study publication failed: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  async addTeamMember(data: Omit<TeamMember, 'id' | 'lastUpdated'>): Promise<TeamMember> {
    try {
      const response = await this.client.post<ApiResponse<TeamMember>>('/content/team-member', data);
      if (!response.data.success || !response.data.data) {
        throw new Error('Failed to add team member');
      }
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(`Team member addition failed: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  async publishBlogArticle(data: Omit<BlogArticle, 'id' | 'lastUpdated'>): Promise<BlogArticle> {
    try {
      const response = await this.client.post<ApiResponse<BlogArticle>>('/content/blog-article', data);
      if (!response.data.success || !response.data.data) {
        throw new Error('Failed to publish blog article');
      }
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(`Blog article publication failed: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  async getContent(id: string): Promise<CaseStudy | TeamMember | BlogArticle> {
    try {
      const response = await this.client.get<ApiResponse<CaseStudy | TeamMember | BlogArticle>>(
        `/content/${id}`
      );
      if (!response.data.success || !response.data.data) {
        throw new Error('Content not found');
      }
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error('Content not found');
      }
      throw error;
    }
  }
}

// Re-export for backwards compatibility with KainosWebsiteClient name
export const KainosWebsiteClient = WebsiteContentClient;
