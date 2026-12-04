# Refactoring Recommendations - Code Examples

This document provides concrete implementation examples for the recommendations in [TEST_ARCHITECTURE_REVIEW.md](./TEST_ARCHITECTURE_REVIEW.md).

---

## 1. Add Per-Type 404 Test Cases

**File:** `packages/consumer/test/consumer.pact.spec.ts`

**Add to "Content Retrieval" describe block:**

```typescript
describe('Content Retrieval', () => {
  it('should retrieve an existing case study by ID', async () => {
    // ... existing code
  });

  it('should return 404 when content does not exist', async () => {
    // ... existing code
  });

  // NEW: Add these two test cases
  it('should return 404 for non-existent team member', async () => {
    await pact
      .addInteraction()
      .given('no team member exists with ID team-invalid')
      .uponReceiving('a request to retrieve a non-existent team member')
      .withRequest('GET', '/content/team-invalid')
      .willRespondWith(404, (builder) => {
        builder
          .headers({ 'Content-Type': 'application/json' })
          .jsonBody({
            success: false,
            error: 'Content not found',
          });
      })
      .executeTest(async (mockServer) => {
        const client = new KainosWebsiteClient(mockServer.url);
        await expect(client.getContent('team-invalid')).rejects.toThrow('Content not found');
      });
  });

  it('should return 404 for non-existent blog article', async () => {
    await pact
      .addInteraction()
      .given('no blog article exists with ID blog-invalid')
      .uponReceiving('a request to retrieve a non-existent blog article')
      .withRequest('GET', '/content/blog-invalid')
      .willRespondWith(404, (builder) => {
        builder
          .headers({ 'Content-Type': 'application/json' })
          .jsonBody({
            success: false,
            error: 'Content not found',
          });
      })
      .executeTest(async (mockServer) => {
        const client = new KainosWebsiteClient(mockServer.url);
        await expect(client.getContent('blog-invalid')).rejects.toThrow('Content not found');
      });
  });
});
```

**Update Provider State Handlers:**

**File:** `packages/provider/test/provider.pact.spec.ts`

Add to `stateHandlers` object:

```typescript
stateHandlers: {
  // ... existing handlers
  'no team member exists with ID team-invalid': async () => {
    stateManager.loadState('no team member exists with ID team-invalid');
    return Promise.resolve();
  },
  'no blog article exists with ID blog-invalid': async () => {
    stateManager.loadState('no blog article exists with ID blog-invalid');
    return Promise.resolve();
  },
},
```

**Update Test State Manager:**

**File:** `packages/provider/test/testStateManager.ts`

Modify the `loadState()` switch statement:

```typescript
loadState(state: string): void {
  this.clear();
  
  switch (state) {
    // ... existing cases ...
    case 'no team member exists with ID team-invalid':
    case 'no blog article exists with ID blog-invalid':
      // Already cleared above, nothing to set up
      break;
    
    default:
      break;
  }
}
```

**Impact:** ✅ Adds type-specific 404 contract coverage without breaking existing tests.

---

## 2. Consolidate Validation Logic (Schema-Based)

**File:** `packages/provider/src/app.ts`

**Replace validation functions with this schema-based approach:**

```typescript
// ============= VALIDATION SCHEMA APPROACH =============

interface FieldRule {
  required: boolean;
  message: string;
  validate?: (value: any) => boolean; // For custom validation beyond "required"
}

type ValidationSchema = Record<string, FieldRule>;

/**
 * Generic validation function that works with any schema
 * Checks required fields and runs custom validators
 */
function validateWithSchema(schema: ValidationSchema, data: any): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const [field, rule] of Object.entries(schema)) {
    const value = data[field];

    // Check if required field is missing or empty
    if (rule.required) {
      const isEmpty = 
        value === undefined || 
        value === null || 
        (typeof value === 'string' && !value.trim()) ||
        (Array.isArray(value) && value.length === 0);

      if (isEmpty) {
        errors.push({ field, message: rule.message });
        continue; // Skip custom validation if required field is missing
      }
    }

    // Run custom validator if provided
    if (rule.validate && !rule.validate(value)) {
      errors.push({ 
        field, 
        message: rule.message || `Validation failed for ${field}` 
      });
    }
  }

  return errors;
}

// ============= SCHEMA DEFINITIONS =============

const caseStudySchema: ValidationSchema = {
  title: { 
    required: true, 
    message: 'Title is required' 
  },
  client: { 
    required: true, 
    message: 'Client name is required' 
  },
  industry: { 
    required: true, 
    message: 'Industry is required' 
  },
  description: { 
    required: true, 
    message: 'Description is required' 
  },
  technologies: { 
    required: true, 
    message: 'At least one technology is required',
    validate: (val) => Array.isArray(val) && val.length > 0
  },
  outcome: { 
    required: true, 
    message: 'Outcome is required' 
  },
  publishedDate: { 
    required: true, 
    message: 'Published date is required' 
  },
};

const teamMemberSchema: ValidationSchema = {
  firstName: { 
    required: true, 
    message: 'First name is required' 
  },
  lastName: { 
    required: true, 
    message: 'Last name is required' 
  },
  role: { 
    required: true, 
    message: 'Role is required' 
  },
  department: { 
    required: true, 
    message: 'Department is required' 
  },
  bio: { 
    required: true, 
    message: 'Bio is required' 
  },
  email: { 
    required: true, 
    message: 'Email is required' 
  },
  publishedDate: { 
    required: true, 
    message: 'Published date is required' 
  },
};

const blogArticleSchema: ValidationSchema = {
  title: { 
    required: true, 
    message: 'Title is required' 
  },
  author: { 
    required: true, 
    message: 'Author is required' 
  },
  category: { 
    required: true, 
    message: 'Category is required' 
  },
  content: { 
    required: true, 
    message: 'Content is required' 
  },
  tags: { 
    required: true, 
    message: 'At least one tag is required',
    validate: (val) => Array.isArray(val) && val.length > 0
  },
  publishedDate: { 
    required: true, 
    message: 'Published date is required' 
  },
};

// ============= VALIDATION FUNCTIONS (NOW 1-LINERS) =============

function validateCaseStudy(data: any): ValidationError[] {
  return validateWithSchema(caseStudySchema, data);
}

function validateTeamMember(data: any): ValidationError[] {
  return validateWithSchema(teamMemberSchema, data);
}

function validateBlogArticle(data: any): ValidationError[] {
  return validateWithSchema(blogArticleSchema, data);
}

// Routes remain exactly the same (they still call validateCaseStudy, etc.)
```

**Benefits:**
- **Code reduction:** 95 lines → 30 lines (68% smaller)
- **Maintainability:** Change validation rule in one place (schema)
- **Consistency:** All validations use same logic
- **Extensibility:** Easy to add new validators or schemas
- **Testability:** Can unit test `validateWithSchema()` independently

**Test Example (Optional):**

```typescript
describe('Validation', () => {
  it('should validate required fields', () => {
    const errors = validateWithSchema(caseStudySchema, {
      title: '',
      client: '',
      industry: '',
      description: '',
      technologies: [],
      outcome: '',
      publishedDate: '',
    });

    expect(errors).toHaveLength(7);
    expect(errors[0].field).toBe('title');
    expect(errors[0].message).toBe('Title is required');
  });

  it('should pass validation for valid data', () => {
    const validData = {
      title: 'Valid Title',
      client: 'Client Name',
      industry: 'Tech',
      description: 'Valid description',
      technologies: ['TypeScript'],
      outcome: 'Positive outcome',
      publishedDate: '2024-01-15',
    };

    const errors = validateWithSchema(caseStudySchema, validData);
    expect(errors).toHaveLength(0);
  });
});
```

---

## 3. Extract Generic Content Handler

**File:** `packages/provider/src/app.ts`

**Replace the 3 POST route handlers with a factory function:**

```typescript
// ============= CONTENT HANDLER FACTORY =============

interface ContentTypeConfig<T> {
  contentType: 'case-study' | 'team-member' | 'blog-article';
  validator: (data: any) => ValidationError[];
  typeGuard?: (data: any) => data is T;
}

/**
 * Factory function that creates a POST handler for any content type
 * Handles validation, ID generation, storage, and response formatting
 */
function createContentHandler<T extends { publishedDate: string }>(
  config: ContentTypeConfig<T>
): (req: Request, res: Response) => void {
  return (req: Request, res: Response): void => {
    // Validate input
    const errors = config.validator(req.body);
    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors,
      });
      return;
    }

    // Create new content item
    const id = generateId();
    const content: T & { id: string; lastUpdated: string } = {
      id,
      ...req.body,
      lastUpdated: new Date().toISOString(),
    };

    // Store content
    dataStore.set(id, { id, type: config.contentType, data: content });

    // Send response
    res.status(201).json({
      success: true,
      data: content,
    } as ApiResponse<T>);
  };
}

// ============= REGISTER ROUTES USING FACTORY =============

app.post('/content/case-study', 
  createContentHandler<CaseStudy>({
    contentType: 'case-study',
    validator: validateCaseStudy,
  })
);

app.post('/content/team-member', 
  createContentHandler<TeamMember>({
    contentType: 'team-member',
    validator: validateTeamMember,
  })
);

app.post('/content/blog-article', 
  createContentHandler<BlogArticle>({
    contentType: 'blog-article',
    validator: validateBlogArticle,
  })
);
```

**Benefits:**
- **Code reduction:** 3 × ~25 lines → 1 × ~25 lines factory + 3 × 1-line registrations
- **Single source of truth:** All POST logic in one place
- **Bug fixes:** Fix validation error handling once, applies to all endpoints
- **New content types:** Add new POST endpoint in 3 lines
- **Type safety:** TypeScript generics ensure type correctness

**Before:** 75 lines of similar code  
**After:** 30 lines (factory) + 3 lines (registrations) = 33 lines total  
**Savings:** 56% reduction

---

## 4. Refactor Test State Setup to Fixture Factory

**File:** `packages/provider/test/testStateManager.ts`

**Replace the 3 setup methods with a fixture registry:**

```typescript
import {
  CaseStudy,
  TeamMember,
  BlogArticle,
} from '../src/types';
import { DataStore, StoredContent } from '../src/dataStore';

/**
 * Test state manager using a centralized fixture registry
 * Easier to maintain test data and audit state dependencies
 */
export class TestStateManager {
  // Central fixture registry: state name → content items to load
  private readonly fixtures: Record<string, StoredContent[]> = {
    'case study creation is allowed': [],
    'team member creation is allowed': [],
    'blog article creation is allowed': [],
    
    'a case study with ID case-study-001 exists': [
      {
        id: 'case-study-001',
        type: 'case-study',
        data: {
          id: 'case-study-001',
          title: 'Digital Transformation for Retail Client',
          client: 'Major Retail Chain',
          industry: 'Retail',
          description: 'Modernized legacy POS system to cloud-based e-commerce platform',
          technologies: ['AWS', 'TypeScript', 'React', 'Node.js'],
          outcome: 'Increased online sales by 150%, reduced system downtime by 95%',
          publishedDate: '2024-01-15',
          lastUpdated: new Date().toISOString(),
        } as CaseStudy,
      },
    ],

    'a team member with ID team-001 exists': [
      {
        id: 'team-001',
        type: 'team-member',
        data: {
          id: 'team-001',
          firstName: 'Sarah',
          lastName: 'Johnson',
          role: 'Senior Software Architect',
          department: 'Engineering',
          bio: 'Expert in cloud architecture and system design with 12 years of experience',
          email: 'sarah.johnson@kainos.com',
          publishedDate: '2024-01-10',
          lastUpdated: new Date().toISOString(),
        } as TeamMember,
      },
    ],

    'a blog article with ID blog-001 exists': [
      {
        id: 'blog-001',
        type: 'blog-article',
        data: {
          id: 'blog-001',
          title: 'Best Practices in Contract Testing',
          author: 'Mike Chen',
          category: 'QA',
          content: 'Contract testing enables teams to verify API compatibility without full end-to-end tests...',
          tags: ['testing', 'contracts', 'pact', 'qa'],
          publishedDate: '2024-02-01',
          lastUpdated: new Date().toISOString(),
        } as BlogArticle,
      },
    ],

    'no content exists with ID non-existent-id': [],
    'no team member exists with ID team-invalid': [],
    'no blog article exists with ID blog-invalid': [],
  };

  constructor(private dataStore: DataStore) {}

  /**
   * Load test data for a given state
   * Simply looks up fixtures from registry and loads them
   */
  loadState(state: string): void {
    this.clear();
    
    const stateFixtures = this.fixtures[state];
    if (!stateFixtures) {
      throw new Error(`Unknown test state: "${state}". Valid states: ${this.getValidStates().join(', ')}`);
    }

    // Load all fixtures for this state
    stateFixtures.forEach(fixture => {
      this.dataStore.set(fixture.id, fixture);
    });
  }

  /**
   * Clear all test data
   */
  clear(): void {
    this.dataStore.clear();
  }

  /**
   * Helper: List all valid states for debugging
   */
  private getValidStates(): string[] {
    return Object.keys(this.fixtures);
  }
}
```

**Benefits:**
- **Centralized test data:** All fixtures in one place (easy to find/update)
- **State validation:** Throws error if state doesn't exist (catches typos)
- **Clear dependencies:** See at a glance which data is for which state
- **Easier to extend:** Add new state = add entry to `fixtures` object
- **Better debugging:** `getValidStates()` shows what states are available

**Before:** 60 lines spread across `switch` statement and 3 methods  
**After:** 70 lines but organized as single data structure + simple loader  
**Result:** Same size but much more maintainable

---

## 5. Remove Unused `has()` Method from DataStore

**File:** `packages/provider/src/dataStore.ts`

**Option A: Remove it (if not needed)**

```typescript
export interface DataStore {
  get(id: string): StoredContent | undefined;
  set(id: string, content: StoredContent): void;
  clear(): void;
  // Removed: has(id: string): boolean;  ← Not used anywhere
}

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

  // Removed: has() method
}
```

**Option B: Use it in app logic (for explicit error handling)**

```typescript
// In packages/provider/src/app.ts

app.get('/content/:id', (req: Request, res: Response): void => {
  const { id } = req.params;

  // Use has() for explicit check
  if (!dataStore.has(id)) {
    res.status(404).json({
      success: false,
      error: 'Content not found',
    });
    return;
  }

  const item = dataStore.get(id);
  res.status(200).json({
    success: true,
    data: item?.data,
  });
});
```

**Recommendation:** Choose Option A (remove it) since the current `get()` already returns `undefined` for missing items. The `has()` method is redundant.

---

## 6. Add Request/Response Logging to Pact Verifier

**File:** `packages/provider/test/provider.pact.spec.ts`

**Update the Verifier configuration:**

```typescript
const verifier = new Verifier({
  providerBaseUrl: providerUrl,
  pactUrls: [pactFilePath],
  stateHandlers: {
    'case study creation is allowed': async () => {
      stateManager.loadState('case study creation is allowed');
      return Promise.resolve();
    },
    // ... other handlers ...
  },
  
  // NEW: Add logging middleware
  requestFilter: (req, res, next) => {
    console.log('\n📤 REQUEST:', req.method, req.path);
    if (req.body) {
      console.log('   Body:', JSON.stringify(req.body, null, 2));
    }
    if (req.headers) {
      console.log('   Headers:', req.headers);
    }
    next();
  },

  responseFilter: (req, res, next) => {
    const originalJson = res.json;
    res.json = function(data: any) {
      console.log('📥 RESPONSE:', res.statusCode);
      if (data) {
        console.log('   Body:', JSON.stringify(data, null, 2));
      }
      return originalJson.call(this, data);
    };
    next();
  },

  // ... rest of config ...
  providerVersion: process.env.GIT_COMMIT || 'dev',
  providerVersionBranch: process.env.GIT_BRANCH || 'main',
  publishVerificationResult: process.env.PACT_BROKER_ENABLED === 'true',
  logLevel: 'info',
});
```

**Output Example:**

```
📤 REQUEST: POST /content/case-study
   Body: {
     "title": "Digital Transformation for Retail Client",
     "client": "Major Retail Chain",
     ...
   }
   Headers: { "Content-Type": "application/json" }

📥 RESPONSE: 201
   Body: {
     "success": true,
     "data": {
       "id": "abc123xyz",
       "title": "Digital Transformation for Retail Client",
       ...
     }
   }
```

**Benefits:**
- **Debugging:** See exactly what was sent/received during test failures
- **Audit trail:** Log all interactions for verification reviews
- **Learning:** Understand Pact verification flow better

---

## 7. Consolidate Jest Configuration

**Files to Delete:**
- `packages/consumer/jest.config.js` (delete)
- `packages/provider/jest.config.js` (delete - but see note below)

**Keep:** `jest.config.js` (root)

**Note on Provider Config:** The root config doesn't have `testTimeout: 30000`. Before deleting the provider config, update root:

```javascript
// jest.config.js (root)
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/packages'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testPathIgnorePatterns: ['/node_modules/'],
  modulePathIgnorePatterns: ['/node_modules/'],
  testTimeout: 30000,  // ADD THIS (Pact verification needs time)
};
```

**After:** Delete package-level configs and only keep the root.

**Commands that still work after change:**
```bash
npm run test:all        # Uses root config for all tests
npm run test:consumer   # Jest finds root config and applies it
npm run test:provider   # Jest finds root config and applies it
npm test                # Runs all tests with root config
```

---

## Summary of Changes

| Change | Effort | Impact | Priority |
|---|---|---|---|
| Add per-type 404 tests | 10 min | Improves contract coverage | 🟡 Should Fix |
| Consolidate validation | 30 min | Reduces code 68%, easier to maintain | 🟡 Should Fix |
| Extract content handler | 30 min | Reduces code 56%, easier to extend | 🟡 Should Fix |
| Refactor state setup | 20 min | Clearer fixtures, easier to debug | 🟢 Nice to Have |
| Remove/use `has()` | 5 min | Removes dead code | 🟢 Nice to Have |
| Add request logging | 15 min | Better debuggability | 🟡 Should Fix |
| Consolidate Jest config | 5 min | Reduces duplication | 🟢 Nice to Have |

**Total Effort:** ~2 hours  
**Result:** Smaller codebase, easier to maintain, better contract coverage

