# PACT Contract Testing: Kainos Website Example

A learning project demonstrating **PACT contract testing** with TypeScript, Express, and Jest. This project implements the Kainos website content management API (case studies, team member profiles, blog articles) with a consumer client, showing how to test service contracts without requiring both services to run simultaneously.

## What is PACT?

PACT is a **consumer-driven contract testing framework** that enables:

- **Decoupled Testing**: Test consumer-provider interactions without running both services together
- **Contract Generation**: Consumers define expected interactions; these contracts are automatically generated and versioned
- **Provider Verification**: Providers verify their APIs satisfy all consumer contracts
- **Shift-Left Testing**: Catch integration issues earlier in the development cycle

### Why Contract Testing?

Instead of end-to-end tests (slow, fragile, require both services running):
```
Consumer E2E Test: Consumer ←→ Real Provider (slow, integrated, fragile)
```

PACT uses contracts:
```
Step 1: Consumer Test generates Contract (fast, isolated mock provider)
Step 2: Provider Test verifies Contract (fast, isolated real provider)
```

**Benefits:**
- Faster feedback loops (no coordinated deployments needed)
- Parallel development (teams can work independently)
- Explicit contracts (API expectations documented as JSON)
- Safe refactoring (change implementation, not contract)

---

## Project Structure

```
pact-kainos-website/
├── packages/
│   ├── consumer/                 # Kainos Frontend Consumer (e.g., Next.js site)
│   │   ├── src/
│   │   │   └── websiteContentClient.ts    # HTTP client wrapper for Kainos Content API
│   │   ├── test/
│   │   │   └── consumer.pact.spec.ts    # Consumer contract tests (generates pacts)
│   │   ├── pacts/                       # Generated contract files (git-ignored)
│   │   └── package.json
│   │
│   └── provider/                 # Kainos Content API (Backend)
│       ├── src/
│       │   ├── app.ts                   # Express server with endpoints
│       │   └── types.ts                 # TypeScript interfaces for content models
│       ├── test/
│       │   └── provider.pact.spec.ts    # Provider verification tests
│       └── package.json
│
├── package.json                  # Root workspace config
├── tsconfig.json                 # Shared TypeScript configuration
├── jest.config.js                # Jest configuration
├── .gitignore                    # Ignores node_modules, pacts/*.json
├── PACT_REAL_WORLD_PATTERNS.md   # Deployment patterns (monorepo vs. distributed)
└── README.md                     # This file
```

### Monorepo Layout

This is a **Yarn Workspace monorepo**, allowing:
- Shared `tsconfig.json` and dependencies
- Cross-package imports (`packages/consumer` can import from `packages/provider/src/types.ts`)
- Single `package-lock` / `yarn.lock`
- Unified npm scripts in root `package.json`

---

## Quick Start

### Prerequisites

- Node.js 22.x (or later) and npm/yarn
- TypeScript 5+

### Installation

```bash
cd pact-kainos-website
npm install
# or
yarn install
```

### Run Consumer Tests (Generates Pacts)

```bash
npm run test:consumer
# or
yarn test:consumer
```

**Output:**
- Pact file generated: `packages/consumer/pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json`
- Shows all interactions the frontend expects from the content API
- Contains matchers (e.g., "any valid ISO 8601 datetime", "alphanumeric ID")

### Run Provider Tests (Verifies Pacts)

**Prerequisites:** Consumer tests must have been run first (to generate pacts).

```bash
npm run test:provider
# or
yarn test:provider
```

**What happens:**
1. Provider API starts on a random free port (via port 0)
2. Pact Verifier loads `KainosWebsiteFrontend-KainosWebsiteContentAPI.json`
3. For each interaction in the pact:
   - Sets up provider state (e.g., "a case study with ID case-study-001 exists")
   - Makes the HTTP request defined in the contract
   - Verifies the response matches the expected structure
4. Reports pass/fail for each interaction

### Run All Tests Sequentially

```bash
npm run test:all
# or
yarn test:all
```

This runs:
1. Consumer tests (generates pacts)
2. Provider verification tests (checks provider matches pacts)

### Start Provider Server (Manual Testing)

```bash
npm run provider:start
# or
yarn provider:start
```

Server runs on `http://localhost:3001` (or set via `PORT` environment variable) with these endpoints:
- `POST /content/case-study` — Publish a case study
- `POST /content/team-member` — Add a team member profile
- `POST /content/blog-article` — Publish a blog article
- `GET /content/:id` — Retrieve any content by ID
- `GET /health` — Health check

**Note:** The provider tests use port 0 to avoid conflicts. The manual server defaults to port 3001.

**Example: Publish a Case Study**

```bash
curl -X POST http://localhost:3001/content/case-study \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Digital Transformation for Retail Client",
    "client": "Major Retail Chain",
    "industry": "Retail",
    "description": "Modernized legacy POS system to cloud-based e-commerce platform",
    "technologies": ["AWS", "TypeScript", "React", "Node.js"],
    "outcome": "Increased online sales by 150%, reduced system downtime by 95%",
    "publishedDate": "2024-01-15"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "abc123xyz",
    "title": "Digital Transformation for Retail Client",
    "client": "Major Retail Chain",
    "industry": "Retail",
    "description": "Modernized legacy POS system to cloud-based e-commerce platform",
    "technologies": ["AWS", "TypeScript", "React", "Node.js"],
    "outcome": "Increased online sales by 150%, reduced system downtime by 95%",
    "publishedDate": "2024-01-15",
    "lastUpdated": "2024-02-04T12:34:56.789Z"
  }
}
```

---

## Automated Testing with GitHub Actions

This project includes a **GitHub Actions CI/CD workflow** (`.github/workflows/contract-tests.yml`) that automatically:

1. **Installs dependencies** across consumer and provider packages
2. **Runs consumer tests** → Generates pact file
3. **Runs provider verification** → Verifies pact against real provider
4. **Uploads pact files** as artifacts for inspection

### How It Works

**On every push to `main` or `develop`** (or on pull requests):

```yaml
jobs:
  contract-tests:
    - Install dependencies
    - Run: npm run test:consumer    # Generates pact
    - Run: npm run test:provider    # Verifies pact
    - Upload: pact files as artifacts
```

**To view workflow results:**
1. Go to your repository on GitHub
2. Click the **"Actions"** tab
3. Select the "Contract Testing" workflow
4. See ✅ (passed) or ❌ (failed) for each run

This ensures contract compatibility is verified automatically on every commit, without manual intervention.

---

### 1. Consumer Tests (`packages/consumer/test/consumer.pact.spec.ts`)

Consumer tests define what the frontend expects from the content API:

```typescript
// Consumer-driven contract: frontend says "I need POST /content/case-study 
// with this payload to return status 201"
await pact
  .addInteraction()
  .given('case study creation is allowed')
  .uponReceiving('a request to publish a case study')
  .withRequest('POST', '/content/case-study', (builder) => {
    builder
      .headers({ 'Content-Type': 'application/json' })
      .jsonBody({
        title: 'Digital Transformation for Retail Client',
        client: 'Major Retail Chain',
        // ... fields
      });
  })
  .willRespondWith(201, (builder) => {
    builder
      .headers({ 'Content-Type': 'application/json' })
      .jsonBody({
        success: true,
        data: {
          id: MatchersV3.regex(/^\w+$/, 'abc123'),  // Matches any alphanumeric ID
          title: MatchersV3.string('Digital Transformation for Retail Client'),
          // ... fields
          lastUpdated: MatchersV3.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/, '2024-01-15T10:00:00Z'),
        },
      });
  })
  .executeTest(async (mockServer) => {
    // Test runs against Pact's mock server (not the real provider)
    const client = new KainosWebsiteClient(mockServer.url);
    const result = await client.publishCaseStudy({...});
    expect(result.title).toBe('Digital Transformation for Retail Client');
  });
```

**Key Concepts:**

- **State Handler** (`given('case study creation is allowed')`): Tells the provider what test data to set up before verification
- **Matcher** (`MatchersV3.regex()`, `MatchersV3.string()`): Flexible expectations using the modern Pact V4 API, matching patterns instead of brittle specific values
- **Mock Server**: Pact runs a mock server; consumer makes real HTTP requests to it
- **Pact Generation**: After the test, Pact generates the pact file containing all defined interactions

### 2. Pact File (`packages/consumer/pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json`)

This is the **contract** — a JSON file documenting all interactions:

```json
{
  "consumer": { "name": "KainosWebsiteFrontend" },
  "provider": { "name": "KainosWebsiteContentAPI" },
  "interactions": [
    {
      "description": "a request to publish a case study",
      "providerState": "case study creation is allowed",
      "request": {
        "method": "POST",
        "path": "/content/case-study",
        "body": { "title": "Digital Transformation...", ... }
      },
      "response": {
        "status": 201,
        "body": {
          "success": true,
          "data": {
            "id": { "pact:matcher": { "match": "regex", "regex": "^\\w+$" } },
            "lastUpdated": { "pact:matcher": { "match": "regex", "regex": "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d{3})?Z$" } },
            ...
          }
        }
      }
    },
    ...
  ]
}
```

This file is **version-controlled** and shared between teams (or published to a Pact Broker).

### 3. Provider Verification (`packages/provider/test/provider.pact.spec.ts`)

Provider tests load the pact and verify the real provider satisfies it:

```typescript
// Important: State handlers must be synchronized with consumer test expectations
const verifier = new Verifier({
  providerBaseUrl: providerUrl,  // Dynamically determined (port 0)
  pactUrls: [pactFilePath],      // Resolved relative to __dirname
  stateHandlers: {
    'case study creation is allowed': async () => {
      // Set up test data before each interaction
      stateManager.loadState('case study creation is allowed');
      return Promise.resolve();
    },
    'a case study with ID case-study-001 exists': async () => {
      stateManager.loadState('a case study with ID case-study-001 exists');
      return Promise.resolve();
    },
    // ... more state handlers
  },
  providerVersion: process.env.GIT_COMMIT || 'dev',
  providerVersionBranch: process.env.GIT_BRANCH || 'main',
  publishVerificationResult: process.env.PACT_BROKER_ENABLED === 'true',
});

return verifier.verifyProvider();
```

**Key Details:**

- **Dynamic Port**: Provider starts on a random free port (`port 0`) to avoid conflicts
- **Correct Path Resolution**: Pact file path is resolved relative to the test file, not `process.cwd()`
- **Data-Driven States**: State handlers use `TestStateManager` to inject test data into the in-memory store
- **Pact Broker Ready**: Configuration includes `providerVersion`, `providerVersionBranch`, and `publishVerificationResult` for future Pact Broker integration

**Process:**

1. Verifier reads the pact JSON
2. For each interaction:
   - Calls the state handler to set up test data
   - Makes the HTTP request defined in the contract
   - Verifies the response matches the expected matchers
3. Reports success/failure

---

## Kainos Website Domain Model

This project models **Kainos website content management** — managing case studies, team member profiles, and blog articles:

### Case Study
- **Purpose**: Showcase client success stories and Kainos expertise
- **Fields**: Title, client name, industry, description, technologies, outcome, published date
- **Endpoint**: `POST /content/case-study`

### Team Member Profile
- **Purpose**: Introduce team members and their expertise
- **Fields**: First/last name, role, department, bio, email, published date
- **Endpoint**: `POST /content/team-member`

### Blog Article
- **Purpose**: Share insights, best practices, and thought leadership
- **Fields**: Title, author, category, content, tags, published date
- **Endpoint**: `POST /content/blog-article`

### Content Retrieval
- **Purpose**: Look up any content item by ID
- **Endpoint**: `GET /content/:id`
- **Returns**: The full content object with timestamps

**Data Model:**

```typescript
interface CaseStudy {
  id: string;
  title: string;
  client: string;
  industry: string;
  description: string;
  technologies: string[];
  outcome: string;
  publishedDate: string;     // ISO 8601: "2024-01-15"
  lastUpdated: string;       // ISO 8601 datetime: "2024-01-15T10:00:00Z"
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Array<{ field: string; message: string }>;
}
```

Similar structures exist for `TeamMember` and `BlogArticle`. The `ApiResponse` wraps all API responses, with optional `error` and `errors` fields for validation/error cases.

---

## Key Learning Points

### 1. Matchers vs. Hardcoded Values

**Brittle (hardcoded values):**
```typescript
willRespondWith: {
  body: { id: "abc123" }  // Too specific; fails if ID generation changes
}
```

**Robust (MatchersV3 — Pact V4 API):**
```typescript
willRespondWith: {
  body: { 
    id: MatchersV3.regex(/^\w+$/, 'abc123'),     // Matches any alphanumeric ID
    title: MatchersV3.string('Case Study Title'),  // Matches any string
    created: MatchersV3.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, '2024-01-15T10:00:00Z'), // ISO datetime
  }
}
```

### 2. Provider States

Provider states set up data before each interaction:

```typescript
stateHandlers: {
  'a case study exists': async () => {
    // Pre-populate test data
    const caseStudy = { id: 'cs-001', title: '...', ... };
    database.insert(caseStudy);
  },
}
```

Without states, consumers couldn't test GET requests (no data to retrieve!).

### 3. Error Cases in Contracts

Test both happy paths and error scenarios:

```typescript
// Happy path
willRespondWith: { status: 201, body: { success: true, data: {...} } }

// Error path
willRespondWith: { status: 400, body: { success: false, error: "Validation failed" } }
```

### 4. Consumer-Driven Contracts

The **consumer defines the contract**, not the provider:

- Consumer says: "I need POST /content/case-study with these fields to return status 201"
- Provider says: "I can satisfy that"
- If provider changes, provider tests will fail, ensuring consumer needs are met

### 5. No Real Database Required

This demo uses in-memory storage (a Map). For real projects:
- Use a test database or
- Mock the database in provider tests
- Pact focuses on **API contracts**, not data persistence

---

## Project Workflow

### Scenario: Consumer Team Works First

1. **Consumer team** writes consumer tests (without provider ready)
   ```bash
   npm run test:consumer
   ```
   → Generates pact file

2. **Consumer team** commits pact file to version control

3. **Provider team** checks out pact file

4. **Provider team** runs provider verification
   ```bash
   npm run test:provider
   ```
   → Verifies provider satisfies the contract

### Scenario: Continuous Delivery Pipeline

1. **Feature branch**: Consumer adds new interaction, commits consumer test + pact
2. **CI Pipeline**:
   - Run consumer tests (generate pacts)
   - Run provider tests (verify pacts)
   - If provider tests fail, provider team is notified to fix it
3. **Merge**: Pact file is updated in main branch
4. **Deploy**: Services can deploy independently (contracts guarantee compatibility)

---

## Extending This Project

### Add More Content Types

Example: Add event listings:

```typescript
// 1. Add type to packages/provider/src/types.ts
interface Event {
  id?: string;
  title: string;
  date: string;
  location: string;
  description: string;
  eventUrl: string;
  publishedDate: string;
  lastUpdated: string;
}

// 2. Add endpoint to packages/provider/src/app.ts
app.post('/content/event', (req, res) => {
  // validation, storage, response
});

// 3. Add consumer method to packages/consumer/src/websiteContentClient.ts
async publishEvent(data: Omit<Event, 'id' | 'lastUpdated'>): Promise<Event> {
  // axios call
}

// 4. Add consumer PACT test to packages/consumer/test/consumer.pact.spec.ts
describe('Event Publishing', () => {
  it('should publish an event successfully', async () => {
    // interaction + executeTest
  });
});

// 5. Add provider state handler to packages/provider/test/provider.pact.spec.ts
'an event exists': async () => {
  getProviderState('an event exists');
  return Promise.resolve();
},

// 6. Run tests
npm run test:all
```

### Add Authentication

Example: Require API key header:

```typescript
// Consumer test
withRequest: {
  method: 'POST',
  path: '/content/case-study',
  headers: {
    'X-API-Key': MatchersV3.string('valid-key'),
  },
  // ... rest of request
}

// Provider verification
requestFilter: (req, res, next) => {
  req.headers['X-API-Key'] = 'valid-key';
  next();
},
```

---

## Real-World Deployment Patterns

This project uses a **monorepo pattern** with local pact files. For distributed systems, see [PACT_REAL_WORLD_PATTERNS.md](./PACT_REAL_WORLD_PATTERNS.md) for:

- **Pact Broker** (recommended for multi-team, multi-repo setups)
- **Artifact Repository** (use existing npm/Maven infrastructure)
- **GitHub Releases** (open-source, small teams)
- **HTTP Endpoints** (custom deployment)

Key differences:
- **Monorepo** (this project): Single repo, shared pact files, tight coupling
- **Distributed with Broker** (production pattern): Multiple repos, centralized pact storage, loose coupling, "Can I Deploy?" verification

Read [PACT_REAL_WORLD_PATTERNS.md](./PACT_REAL_WORLD_PATTERNS.md) to understand when to move from monorepo to distributed patterns.

---

## Troubleshooting

### "EADDRINUSE: address already in use :::3001"

**For manual provider server** (`npm run provider:start`), port 3001 is already in use:

```bash
# Kill process using port 3001
lsof -ti:3001 | xargs kill -9
# or
npx kill-port 3001
```

**Note:** Provider tests use `port 0` (OS picks a free port automatically), so this error shouldn't occur during `npm run test:provider`.

### "Pact file not found"

Consumer tests must run first to generate the pact:

```bash
npm run test:consumer  # Generates pact file
npm run test:provider  # Verifies pact
```

### Provider test fails: "Expected ... but received ..."

The provider API response doesn't match the contract. Fix the provider code:

```typescript
// Example: Provider returns wrong field name
// Contract expects: { success: true }
// Provider returns: { ok: true }
// Fix: Use correct field name
res.json({ success: true, data: contentItem });
```

### Consumer test fails: "Failed to publish case study"

Check the mock server URL and request payload:

```typescript
executeTest(async (mockServer) => {
  console.log('Mock server URL:', mockServer.url);
  const client = new KainosWebsiteClient(mockServer.url);
  // ...
});
```

---

## Further Reading

- **PACT Documentation**: https://docs.pact.sh
- **Consumer-Driven Contracts**: https://martinfowler.com/articles/consumerDrivenContracts.html
- **Pact with TypeScript**: https://github.com/pact-foundation/pact-js
- **Contract Testing Guide**: https://www.testingeducation.org/contract-testing
- **Pact Broker for Production**: https://docs.pact.sh/pact-broker

---

## About This Template

This project is designed as a **learning template for QA capabilities** to understand and implement contract testing on their own projects. The Kainos website domain was chosen as a real-world example that's relatable to teams implementing content management and marketing systems.

**Key takeaways for teams:**
1. Contract testing enables parallel development across teams
2. Consumers define the contract, providers verify they can satisfy it
3. Pacts are version-controlled and serve as living documentation
4. The same patterns work in monorepos and distributed systems (see PACT_REAL_WORLD_PATTERNS.md)
5. Start simple, then integrate with Pact Broker for production systems

---

## License

MIT

---

Happy contract testing! 🎉
