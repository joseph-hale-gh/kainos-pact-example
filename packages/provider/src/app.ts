import express, { Express, Request, Response } from 'express';
import {
  CaseStudy,
  TeamMember,
  BlogArticle,
  ApiResponse,
  ValidationError,
} from './types';
import { DataStore, InMemoryDataStore } from './dataStore';

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Injected data store (can be replaced with database in production)
let dataStore: DataStore = new InMemoryDataStore();

// Middleware
app.use(express.json());

// Utility: Generate random alphanumeric ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

// Validation functions for content models
// Each content type has its own validation rules to ensure data quality

function validateCaseStudy(data: any): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!data.title?.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!data.client?.trim()) errors.push({ field: 'client', message: 'Client name is required' });
  if (!data.industry?.trim()) errors.push({ field: 'industry', message: 'Industry is required' });
  if (!data.description?.trim()) errors.push({ field: 'description', message: 'Description is required' });
  if (!Array.isArray(data.technologies) || data.technologies.length === 0) {
    errors.push({ field: 'technologies', message: 'At least one technology is required' });
  }
  if (!data.outcome?.trim()) errors.push({ field: 'outcome', message: 'Outcome is required' });
  if (!data.publishedDate?.trim()) errors.push({ field: 'publishedDate', message: 'Published date is required' });
  return errors;
}

function validateTeamMember(data: any): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!data.firstName?.trim()) errors.push({ field: 'firstName', message: 'First name is required' });
  if (!data.lastName?.trim()) errors.push({ field: 'lastName', message: 'Last name is required' });
  if (!data.role?.trim()) errors.push({ field: 'role', message: 'Role is required' });
  if (!data.department?.trim()) errors.push({ field: 'department', message: 'Department is required' });
  if (!data.bio?.trim()) errors.push({ field: 'bio', message: 'Bio is required' });
  if (!data.email?.trim()) errors.push({ field: 'email', message: 'Email is required' });
  return errors;
}

function validateBlogArticle(data: any): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!data.title?.trim()) errors.push({ field: 'title', message: 'Title is required' });
  if (!data.author?.trim()) errors.push({ field: 'author', message: 'Author is required' });
  if (!data.category?.trim()) errors.push({ field: 'category', message: 'Category is required' });
  if (!data.content?.trim()) errors.push({ field: 'content', message: 'Content is required' });
  if (!Array.isArray(data.tags) || data.tags.length === 0) {
    errors.push({ field: 'tags', message: 'At least one tag is required' });
  }
  if (!data.publishedDate?.trim()) errors.push({ field: 'publishedDate', message: 'Published date is required' });
  return errors;
}

// Routes for Kainos website content management

// POST /content/case-study - Create a new case study
app.post('/content/case-study', (req: Request, res: Response): void => {
  const errors = validateCaseStudy(req.body);

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors,
    });
    return;
  }

  const id = generateId();
  const caseStudy: CaseStudy = {
    id,
    ...req.body,
    lastUpdated: new Date().toISOString(),
  };

  dataStore.set(id, { id, type: 'case-study', data: caseStudy });

  res.status(201).json({
    success: true,
    data: caseStudy,
  } as ApiResponse<CaseStudy>);
});

// POST /content/team-member - Add a new team member
app.post('/content/team-member', (req: Request, res: Response): void => {
  const errors = validateTeamMember(req.body);

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors,
    });
    return;
  }

  const id = generateId();
  const teamMember: TeamMember = {
    id,
    ...req.body,
    lastUpdated: new Date().toISOString(),
  };

  dataStore.set(id, { id, type: 'team-member', data: teamMember });

  res.status(201).json({
    success: true,
    data: teamMember,
  } as ApiResponse<TeamMember>);
});

// POST /content/blog-article - Publish a new blog article
app.post('/content/blog-article', (req: Request, res: Response): void => {
  const errors = validateBlogArticle(req.body);

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors,
    });
    return;
  }

  const id = generateId();
  const article: BlogArticle = {
    id,
    ...req.body,
    lastUpdated: new Date().toISOString(),
  };

  dataStore.set(id, { id, type: 'blog-article', data: article });

  res.status(201).json({
    success: true,
    data: article,
  } as ApiResponse<BlogArticle>);
});

// GET /content/:id - Retrieve any content item by ID
app.get('/content/:id', (req: Request, res: Response): void => {
  const { id } = req.params;
  const item = dataStore.get(id);

  if (!item) {
    res.status(404).json({
      success: false,
      error: 'Content not found',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: item.data,
  });
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Dependency injection for testing
// Allows tests to inject their own data store for state management
export function setDataStore(store: DataStore): void {
  dataStore = store;
}

// Start server (only if this file is run directly)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Provider API listening on port ${PORT}`);
  });
}

export default app;
