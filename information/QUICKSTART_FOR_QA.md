# Quick Start Guide for QA Capability Teams

Welcome! This template is designed to help you understand and implement **PACT contract testing** in your own projects.

## What You Have

A fully functional PACT contract testing template using the **Kainos website content management system** as the domain example.

```
pact-kainos-website/
├── Consumer: "KainosWebsiteFrontend" (frontend app wanting to access content API)
└── Provider: "KainosWebsiteContentAPI" (backend content management API)
```

## Running the Tests

### 1. Generate Consumer Pacts (Frontend Expectations)

```bash
npm run test:consumer
```

This runs consumer tests and generates a contract file:
```
packages/consumer/pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json
```

### 2. Verify Provider (Backend Verification)

```bash
npm run test:provider
```

This verifies the backend satisfies the contract expectations.

### 3. Run Everything

```bash
npm run test:all
```

Both consumer and provider tests run sequentially.

## Understanding the Structure

> **For a detailed project walkthrough**, see [README.md → How PACT Works in This Project](./README.md#how-pact-works-in-this-project)

### Consumer Tests (`packages/consumer/test/consumer.pact.spec.ts`)

```typescript
// Consumer says: "I need to publish case studies with this structure"
await pact
  .addInteraction()
  .uponReceiving('a request to publish a case study')
  .withRequest('POST', '/content/case-study', (builder) => {
    // Request payload definition
  })
  .willRespondWith(201, (builder) => {
    // Expected response structure
  })
  .executeTest(async (mockServer) => {
    // Test runs against Pact's mock server (not the real provider)
  });
```

**Key Concept**: Consumer tests define the **contract** (expectations).

### Provider Tests (`packages/provider/test/provider.pact.spec.ts`)

```typescript
// Provider says: "I will verify I can satisfy all these contracts"
const verifier = new Verifier({
  providerBaseUrl: providerUrl,  // Dynamically determined (port 0 for testing)
  pactUrls: [pactFilePath],      // Correctly resolved path
  stateHandlers: {
    'case study creation is allowed': async () => {
      stateManager.loadState('case study creation is allowed');
      return Promise.resolve();
    },
    'a case study with ID case-study-001 exists': async () => {
      stateManager.loadState('a case study with ID case-study-001 exists');
      return Promise.resolve();
    }
  }
});

return verifier.verifyProvider();
```

**Key Concept**: Provider tests verify the **implementation** matches the contract.

## The Contract File

After running consumer tests, inspect the generated pact:

```bash
cat packages/consumer/pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json
```

This JSON file documents:
- Consumer expectations (requests)
- Expected provider responses
- Matchers (flexible expectations like "any alphanumeric ID")

**Important**: This file is **version-controlled** and shared between teams.

## Key Concepts

> **For more detailed explanations and code examples**, see [README.md → Key Learning Points](./README.md#key-learning-points)

### 1. Consumer-Driven Contracts

```
Consumer defines what it needs
        ↓
Pact generates contract file
        ↓
Provider verifies they can satisfy it
        ↓
Both teams confident → independent deployment
```

### 2. Matchers (Flexible Expectations)

**Brittle:**
```typescript
body: { id: "abc123" }  // Fails if ID format changes
```

**Robust (MatchersV3 — Pact V4 API):**
```typescript
body: { 
  id: MatchersV3.regex(/^\w+$/, 'abc123'),     // Any alphanumeric ID
  title: MatchersV3.string('My Title'),          // Any string
  created: MatchersV3.regex(/^\d{4}-\d{2}-\d{2}T/, '2024-01-15T10:00:00Z')  // ISO datetime
}
```

### 3. Provider States (Pre-Condition Setup)

```typescript
given('a case study exists')  // State handler prepares test data
  // Then make the request
  // Provider responds with existing case study
```

## Adapting This Template

To use this for your own domain:

### Step 1: Rename Domain Types

Before:
```typescript
interface CaseStudy {
  title: string;
  client: string;
  // ...
}
```

Your Domain:
```typescript
interface YourDomainModel {
  field1: string;
  field2: string;
  // ...
}
```

### Step 2: Update API Endpoints

Before:
```typescript
POST /content/case-study
POST /content/team-member
POST /content/blog-article
GET /content/:id
```

Your API:
```typescript
POST /your-endpoints/model1
POST /your-endpoints/model2
GET /your-endpoints/:id
```

### Step 3: Update Provider States

Before:
```typescript
given('provider is ready')  // Generic state
given('a case study exists')
```

Your States:
```typescript
given('creation is allowed')
given('a user with ID user-123 exists')
given('no data exists for ID not-found')
```

### Step 4: Update Consumer Tests

Rename test interactions to match your API:
```typescript
it('should create a your-model successfully', async () => {
  await pact
    .addInteraction()
    .given('creation is allowed')
    .uponReceiving('a request to create a your-model')
    .withRequest('POST', '/your-endpoints/model1', (builder) => {
      // Your payload
    })
    // ... test code
});
```

### Step 5: Update Provider Implementation

Implement your endpoints to satisfy the contracts.

### Step 5: Run Tests

```bash
npm run test:all
```

Your pact file will document your contracts!

## Real-World Deployment

This template uses a **monorepo pattern** (both services in one repo).

For production multi-team scenarios, see:
- **PACT_REAL_WORLD_PATTERNS.md** — Explains 5 deployment patterns
- **Migration Path** → How to scale from monorepo to Pact Broker

**Key Difference:**
- **Monorepo** (this template): Easy to start, good for learning
- **Pact Broker** (production): Teams work independently, safer deployments

## Documentation

- **README.md** — Complete guide with examples
- **PACT_REAL_WORLD_PATTERNS.md** — Production deployment patterns

## Common Questions

### Q: When should we use contract testing?

**A:** When:
- You have independent consumer/provider teams
- Services deploy on different schedules
- You want to catch breaking changes early
- Traditional end-to-end tests are too slow

### Q: Can we use this with microservices?

**A:** Yes! This is designed for multi-service architectures. See PACT_REAL_WORLD_PATTERNS.md for multi-team patterns.

### Q: How do we share pacts between independent repos?

**A:** 5 options documented in PACT_REAL_WORLD_PATTERNS.md:
1. **Pact Broker** (recommended)
2. Artifact Repository (npm, Maven)
3. GitHub Releases
4. HTTP Endpoints
5. Email/Manual (not recommended)

### Q: Does this work with authentication?

**A:** Yes! Add headers to requests:
```typescript
withRequest('POST', '/content/case-study', (builder) => {
  builder
    .headers({ 'X-API-Key': MatchersV3.string('valid-key') })
    // ...
});
```

### Q: Can we test error cases?

**A:** Yes! Create separate interactions:
```typescript
// Happy path
.willRespondWith(201, { success: true, data: {...} })

// Error case  
.willRespondWith(400, { success: false, error: 'Validation failed' })
```

## Next Steps

1. ✅ Run the tests: `npm run test:all`
2. ✅ Read README.md for detailed explanation
3. ✅ Inspect the generated pact file
4. ✅ Understand PACT_REAL_WORLD_PATTERNS.md
5. ✅ Adapt this template to your domain
6. ✅ Implement contract tests in your project

## Support & Learning

- **Official PACT Docs**: https://docs.pact.sh
- **Pact JS**: https://github.com/pact-foundation/pact-js
- **Consumer-Driven Contracts**: https://martinfowler.com/articles/consumerDrivenContracts.html

---

Ready to implement contract testing in your projects? Start with this template and adapt it! 🚀
