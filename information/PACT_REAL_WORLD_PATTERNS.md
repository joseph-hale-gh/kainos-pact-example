# Pact in Real-World Multi-Repository Scenarios

## Overview

This document explains how PACT contract testing is used in production environments. The key distinction is between:

1. **Monorepo Pattern** (what this project uses): Single repository with both consumer and provider, pacts stored locally
2. **Distributed Pattern** (production): Multiple independent repositories, pacts shared via a central broker or artifact repository

---

## Current Setup (Monorepo Pattern)

Your current test uses correctly resolved paths (relative to test file):

```typescript
const pactFilePath = path.resolve(
  __dirname,
  '../../consumer/pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json'
);
const verifier = new Verifier({
  providerBaseUrl: providerUrl,  // port 0 for testing
  pactUrls: [pactFilePath],
  stateHandlers: {
    'case study creation is allowed': async () => {
      stateManager.loadState('case study creation is allowed');
      return Promise.resolve();
    },
    // ... more handlers
  },
});
```

**Characteristics:**
- ✅ Simple to set up and understand
- ✅ Perfect for learning PACT concepts
- ✅ Easy cross-package imports and debugging
- ✅ CI/CD pipeline included (.github/workflows/contract-tests.yml)
- ❌ Tight coupling: both services must be in the same repo
- ❌ Consumer and provider teams cannot work independently (would need Pact Broker)
- ❌ No "Can I Deploy?" verification (would need Pact Broker)
- ❌ Scales poorly with multiple teams/services (would need Pact Broker)

---

## Real-World Pattern 1: Pact Broker (Recommended for Production)

The **Pact Broker** is a central repository that stores and manages pacts. It acts as a middleman between consumer and provider repos.

### How It Works

```
Consumer Repo                 Pact Broker                    Provider Repo
  │                              │                              │
  ├─ Run tests                   │                              │
  ├─ Generate pacts              │                              │
  └─ PUBLISH pacts ────────────► │                              │
     (via CI/CD)                 │                              │
                                 │                              │
                            (Stores & versions                 │
                             all pacts)                        │
                                 │                              │
                                 │ ◄────── RETRIEVE pacts ───────┤
                                 │         Provider verifies     │
                                 │         (via CI/CD)           │
```

### Consumer Side (CI/CD Pipeline)

```bash
#!/bin/bash
# 1. Run consumer tests (generates pacts)
npm test

# 2. Publish pacts to Pact Broker with version tag
pact-cli publish ./pacts \
  --consumer-app-version="${CI_COMMIT_SHA}" \
  --broker-base-url="https://pact-broker.example.com" \
  --broker-token="${PACTFLOW_TOKEN}"

# 3. Check if safe to deploy (can consumers work with this version?)
pact-cli can-i-deploy \
  --consumer-app-version="${CI_COMMIT_SHA}" \
  --broker-base-url="https://pact-broker.example.com" \
  --broker-token="${PACTFLOW_TOKEN}" \
  --publish-verification-result
```

### Provider Side (TypeScript/Jest)

```typescript
import { Verifier } from '@pact-foundation/pact';

// Key difference: retrieve pacts from broker, not local filesystem
const verifier = new Verifier({
  providerBaseUrl: 'http://localhost:3001',
  
  // Connect to Pact Broker instead of local files
  pactBrokerUrl: 'https://pact-broker.example.com',
  pactBrokerToken: process.env.PACTFLOW_TOKEN,
  
  // Retrieve pacts for this provider
  provider: 'KainosWebsiteContentAPI',
  
  // Only verify pacts that are tagged as 'main' or 'prod'
  // This avoids verifying experimental/feature-branch pacts
  consumerVersionSelectors: [
    { tag: 'main', latest: true },
    { tag: 'prod', latest: true }
  ],
  
  // Important: publish results back to broker for "Can I Deploy?" verification
  publishVerificationResult: true,
  providerVersion: process.env.CI_COMMIT_SHA,
  
  stateHandlers: {
    'provider is ready': async () => {
      clearState();
      return Promise.resolve();
    },
    'a case study exists': async () => {
      clearState();
      getProviderState('a case study exists');
      return Promise.resolve();
    },
    // ... more state handlers
  },
  
  logLevel: 'info',
});

// Run verification and report results
return verifier.verifyProvider();
```

### Provider Side (CI/CD Pipeline)

```bash
#!/bin/bash
# 1. Run provider tests (automatically retrieves and verifies pacts)
npm test

# 2. If tests pass, check if safe to deploy (do providers satisfy all consumers?)
pact-cli can-i-deploy \
  --provider-app-version="${CI_COMMIT_SHA}" \
  --broker-base-url="https://pact-broker.example.com" \
  --broker-token="${PACTFLOW_TOKEN}"
```

### Key Broker Features

✅ **Version Tracking**: Track which consumer/provider versions are compatible  
✅ **"Can I Deploy?" Matrix**: Answer "is my version safe to deploy?" before releasing  
✅ **Consumer Tagging**: Tag pacts as "main", "prod", "staging" to control which get verified  
✅ **Historical Analysis**: View contract evolution over time  
✅ **Provider Failure Notifications**: Alert consumers when provider breaks their contract  

### Setup Options

- **PactFlow.io** (SaaS, recommended)
  - Official Pact Broker hosted service
  - No infrastructure maintenance needed
  - Free tier available
  - https://pactflow.io

- **Self-Hosted Pact Broker** (Open source)
  - Deploy in your own infrastructure (Docker, Kubernetes)
  - Full control, no vendor lock-in
  - Requires PostgreSQL database
  - https://github.com/pact-foundation/pact_broker

### Consumer-Provider CI/CD Flow (Pact Broker)

```
┌──────────────────────────────────────────────────────────────────────┐
│                      CONSUMER CI/CD                                  │
├──────────────────────────────────────────────────────────────────────┤
│ 1. npm test                    (generates pacts)                      │
│ 2. pact-cli publish            (uploads to Pact Broker)               │
│ 3. pact-cli can-i-deploy       (checks compatibility)                 │
│    └─ "Can I merge? Do providers support my contract?"                │
│       → ✅ YES → Merge to main                                       │
│       → ❌ NO → Provider team must fix their implementation           │
└──────────────────────────────────────────────────────────────────────┘
              │
              │ (async, independent)
              ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      PROVIDER CI/CD                                  │
├──────────────────────────────────────────────────────────────────────┤
│ 1. npm test                    (retrieves pacts from broker)          │
│ 2. pact-cli verify             (runs provider verification)           │
│ 3. pact-cli publish-verification-result (back to Broker)              │
│ 4. pact-cli can-i-deploy       (checks compatibility)                 │
│    └─ "Can I merge? Do consumers work with my implementation?"        │
│       → ✅ YES → Merge to main                                       │
│       → ❌ NO → Consumer team needs to update their contract          │
└──────────────────────────────────────────────────────────────────────┘
              │
              ▼
         ✅ DEPLOY TO PROD
         (Both sides approved)
```

---

## Real-World Pattern 2: Artifact Repository (NPM/Maven/Artifactory)

For teams already using an artifact repository (npm registry, Maven Central, Artifactory, etc.), pacts can be published as versioned artifacts.

### How It Works

```
Consumer Repo                Artifact Repo                  Provider Repo
  │                              │                              │
  ├─ Generate pacts              │                              │
  ├─ npm pack                    │                              │
  └─ npm publish ───────────────► │                              │
     (pacts in tarball)      (Stores versions)                 │
                                 │                              │
                                 │ ◄────── npm install ──────────┤
                                 │         Download pacts        │
```

### Consumer Side

```bash
# 1. Generate pacts
npm test

# 2. Create a package with pacts
npm pack

# 3. Publish to artifact repository
npm publish --registry https://artifactory.example.com/npm

# Or manually upload the pacts directory:
# artifactory-cli upload pacts/ my-pacts-artifactory/pacts/
```

### Provider Side

```typescript
import { Verifier } from '@pact-foundation/pact';
import axios from 'axios';
import path from 'path';
import fs from 'fs';

// Download pacts from artifact repository before verification
async function downloadPactsFromArtifactory() {
  const artifactoryUrl = 'https://artifactory.example.com/artifactory/pacts';
  const pactFile = 'KainosWebsiteFrontend-KainosWebsiteContentAPI.json';
  
  const response = await axios.get(`${artifactoryUrl}/${pactFile}`, {
    headers: { Authorization: `Bearer ${process.env.ARTIFACTORY_TOKEN}` }
  });
  
  const pactPath = path.join(process.cwd(), 'downloaded-pacts', pactFile);
  fs.mkdirSync(path.dirname(pactPath), { recursive: true });
  fs.writeFileSync(pactPath, JSON.stringify(response.data, null, 2));
  
  return pactPath;
}

// In your provider test
const verifier = new Verifier({
  providerBaseUrl: 'http://localhost:3001',
  pactUrls: [await downloadPactsFromArtifactory()],
  stateHandlers: { /* ... */ }
});

await verifier.verifyProvider();
```

### Advantages & Disadvantages

**Advantages:**
- ✅ Uses existing infrastructure (no new service to maintain)
- ✅ Familiar versioning patterns (semver, tags)
- ✅ Works well for internal distribution

**Disadvantages:**
- ❌ Less Pact-specific tooling
- ❌ No "Can I Deploy?" verification
- ❌ Manual coordination (no automatic failure notifications)
- ❌ Harder to track contract evolution across versions

### When to Use

- You already have Artifactory or Maven Central set up
- Your organization prefers self-hosted solutions
- You have <5 services (manual coordination is acceptable)

---

## Real-World Pattern 3: GitHub Releases / Git Tags

For smaller teams or open-source projects, pacts can be versioned via Git tags and published to GitHub Releases.

### How It Works

```
Consumer Repo (GitHub)         GitHub Releases           Provider Repo (GitHub)
  │                                │                              │
  ├─ Run tests                     │                              │
  ├─ Generate pacts                │                              │
  └─ Create Git tag ──────────────► │                              │
     git tag pacts-v1.2.3         (Store artifacts)              │
                                   │                              │
                                   │ ◄────── Download release ─────┤
                                   │         Verify pacts          │
```

### Consumer Side

```bash
# After tests pass, tag the pacts
git tag pacts-v1.2.3
git push origin pacts-v1.2.3

# Or upload to GitHub Releases
gh release create pacts-v1.2.3 pacts/*.json
```

### Provider Side

```typescript
import { Verifier } from '@pact-foundation/pact';
import axios from 'axios';
import fs from 'fs';

async function downloadPactsFromGitHub() {
  const owner = 'kainos-org';
  const repo = 'kainos-website-frontend';
  const tag = 'pacts-v1.2.3';  // or 'pacts-latest'
  
  // Get the release
  const response = await axios.get(
    `https://api.github.com/repos/${owner}/${repo}/releases/tags/${tag}`,
    { headers: { Authorization: `token ${process.env.GITHUB_TOKEN}` } }
  );
  
  // Find and download the pact file
  const pactAsset = response.data.assets.find((a: any) => 
    a.name.includes('KainosWebsiteFrontend-KainosWebsiteContentAPI')
  );
  
  if (!pactAsset) {
    throw new Error('Pact file not found in release');
  }
  
  const pactContent = await axios.get(pactAsset.browser_download_url);
  const pactPath = 'pact.json';
  fs.writeFileSync(pactPath, JSON.stringify(pactContent.data, null, 2));
  
  return pactPath;
}

// In your provider test
const verifier = new Verifier({
  providerBaseUrl: 'http://localhost:3001',
  pactUrls: [await downloadPactsFromGitHub()],
  stateHandlers: { /* ... */ }
});

await verifier.verifyProvider();
```

### Advantages & Disadvantages

**Advantages:**
- ✅ No additional infrastructure
- ✅ Tight GitHub integration
- ✅ Works well for open-source projects

**Disadvantages:**
- ❌ No "Can I Deploy?" verification
- ❌ Manual release coordination
- ❌ Limited to GitHub (not portable)
- ❌ No consumer-failure notifications

### When to Use

- Open-source projects
- Small teams with <5 services
- Already using GitHub heavily

---

## Real-World Pattern 4: HTTP Endpoints (Pact in URL)

For maximum flexibility, pass pact URLs directly without any infrastructure changes.

### How It Works

```
Consumer CI publishes to         HTTP Server           Provider CI retrieves
a simple web server                 │                        │
  │                                 │                        │
  ├─ Run tests                      │                        │
  ├─ Upload pacts ───────────────► │                        │
     curl -X POST                   │                        │
     /upload                        │                        │
                                    │                        │
                                    │ ◄────── GET ───────────┤
                                    │         Verify pacts   │
```

### Consumer Side (CI publishes to a simple HTTP server)

```bash
# After tests, upload pacts to a web server
curl -X POST \
  -F "file=@./pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json" \
  https://pacts.company.com/upload
```

### Provider Side

```typescript
const verifier = new Verifier({
  providerBaseUrl: 'http://localhost:3001',
  pactUrls: [
    'https://pacts.company.com/pacts/KainosWebsiteFrontend-KainosWebsiteContentAPI.json'
  ],
  stateHandlers: { /* ... */ }
});
```

### Advantages & Disadvantages

**Advantages:**
- ✅ Maximum flexibility
- ✅ Works with any infrastructure

**Disadvantages:**
- ❌ No "Can I Deploy?" verification
- ❌ Requires maintaining custom upload server
- ❌ No versioning or history
- ❌ Manual error handling

### When to Use

- Custom infrastructure requirements
- One-off setups
- Not recommended for production systems

---

## Comparison Table

| Pattern | Setup Complexity | Tooling | "Can I Deploy?" | Best For | Scale |
|---------|------------------|---------|-----------------|----------|-------|
| **Monorepo (Local)** | Very Simple | None | ❌ No | Learning, single team | 1-2 services |
| **Pact Broker** | Moderate | Native Pact | ✅ Yes | Enterprise, multi-team | 10+ services |
| **Artifact Repo** | Simple | Custom | ❌ Manual | Existing infrastructure | 3-8 services |
| **GitHub Releases** | Simple | Custom | ❌ Manual | Open source, small teams | 2-5 services |
| **HTTP Endpoints** | Complex | Custom | ❌ Manual | Custom requirements | Varies |

---

## Migration Path: Monorepo → Pact Broker

As your organization grows, here's how to migrate from this monorepo pattern to Pact Broker:

### Phase 1: Set Up Broker

```bash
# Option A: Use PactFlow SaaS (recommended)
# Sign up at https://pactflow.io
# Get your workspace URL and token

# Option B: Self-host Pact Broker
docker run -d \
  -e PACT_BROKER_DATABASE_URL=postgresql://user:pass@db:5432/pacts \
  -p 8080:8080 \
  pactfoundation/pact-broker:latest
```

### Phase 2: Update Consumer CI/CD

```bash
# Before: Consumer tests generate pacts locally
npm test

# After: Consumer tests generate pacts + publish to broker
npm test

pact-cli publish ./pacts \
  --consumer-app-version="${CI_COMMIT_SHA}" \
  --broker-base-url="https://MY_WORKSPACE.pactflow.io" \
  --broker-token="${PACTFLOW_TOKEN}"

pact-cli can-i-deploy \
  --consumer-app-version="${CI_COMMIT_SHA}" \
  --broker-base-url="https://MY_WORKSPACE.pactflow.io" \
  --broker-token="${PACTFLOW_TOKEN}"
```

### Phase 3: Update Provider Verification

```typescript
// Before: Provider retrieves pacts from local filesystem
const verifier = new Verifier({
  providerBaseUrl: 'http://localhost:3001',
  pactUrls: [path.join(__dirname, '../consumer/pacts/pact.json')],
  stateHandlers: { /* ... */ }
});

// After: Provider retrieves pacts from Pact Broker
const verifier = new Verifier({
  providerBaseUrl: 'http://localhost:3001',
  pactBrokerUrl: 'https://MY_WORKSPACE.pactflow.io',
  pactBrokerToken: process.env.PACTFLOW_TOKEN,
  provider: 'KainosWebsiteContentAPI',
  consumerVersionSelectors: [{ tag: 'main', latest: true }],
  publishVerificationResult: true,
  providerVersion: process.env.CI_COMMIT_SHA,
  stateHandlers: { /* ... */ }
});

await verifier.verifyProvider();
```

### Phase 4: Update Provider CI/CD

```bash
# Before: Provider verifies local pacts
npm test

# After: Provider retrieves pacts from broker + publishes results
npm test

pact-cli can-i-deploy \
  --provider-app-version="${CI_COMMIT_SHA}" \
  --broker-base-url="https://MY_WORKSPACE.pactflow.io" \
  --broker-token="${PACTFLOW_TOKEN}"
```

### Phase 5: Deploy with Confidence

Both consumer and provider can now:
1. Merge to main independently
2. Deploy independently (if "Can I Deploy?" returns ✅)
3. Know they won't break each other

---

## Key Takeaways

1. **Monorepo** (this project) = Good for learning and teams <5 people
2. **Pact Broker** = Industry standard for distributed systems at scale
3. **Artifact Repo** = Pragmatic for existing infrastructure
4. **GitHub Releases** = Good for open-source, tight GitHub integration
5. **HTTP Endpoints** = Last resort for custom requirements

**Production Recommendation:**
- Start with Pact Broker (PactFlow.io SaaS is simplest)
- It's the only pattern that provides "Can I Deploy?" verification
- Prevents breaking changes from reaching production
- Enables true asynchronous, independent deployments

---

## Further Reading

- **Pact Broker Documentation**: https://docs.pact.sh/pact-broker
- **PactFlow (Hosted Broker)**: https://docs.pactflow.io
- **Can I Deploy Verification**: https://docs.pact.sh/can-i-deploy
- **Consumer-Driven Contract Testing**: https://martinfowler.com/articles/consumerDrivenContracts.html
