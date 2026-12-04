# 🎯 START HERE - PACT Contract Testing Template

Welcome to the Kainos Website PACT Contract Testing template! This is a learning resource for the QA capability.

## 📚 Documentation Guide

Read these in order:

### 1. **QUICKSTART_FOR_QA.md** ← Start here if you're new to PACT
- 15-minute quick start
- Running the tests
- Understanding the structure
- Adapting to your domain

### 2. **README.md** ← Comprehensive guide
- Complete PACT explanation
- How this project works
- Key learning points
- Troubleshooting

### 3. **PACT_REAL_WORLD_PATTERNS.md** ← Production patterns
- **This monorepo pattern** (learning/small teams)
- **Pact Broker pattern** (production, recommended)
- 3 more deployment patterns
- Migration path from learning to production

---

## 🚀 Quick Start (5 minutes)

```bash
# Install dependencies
npm install

# Run all tests (consumer + provider)
npm run test:all

# Or run separately:
npm run test:consumer  # Generates pact
npm run test:provider  # Verifies against pact
```

Expected output: ✅ All tests passing

---

## 🤔 Which Document Should I Read?

**I want to...**

- **Learn PACT basics**: Read QUICKSTART_FOR_QA.md
- **Understand this project deeply**: Read README.md
- **Plan production deployment**: Read PACT_REAL_WORLD_PATTERNS.md
- **Adapt this to my domain**: Read QUICKSTART_FOR_QA.md → Adaptation section

---

## 🏗️ Project Structure

```
pact-kainos-website/
├── packages/
│   ├── consumer/           # Frontend app (Kainos website frontend)
│   │   ├── src/
│   │   │   └── websiteContentClient.ts    # HTTP client
│   │   ├── test/
│   │   │   └── consumer.pact.spec.ts    # Consumer tests (define contracts)
│   │   └── pacts/                       # Generated pact files
│   │
│   └── provider/           # Backend API (Content management API)
│       ├── src/
│       │   ├── app.ts                   # Express server with endpoints
│       │   └── types.ts                 # TypeScript types
│       └── test/
│           └── provider.pact.spec.ts    # Provider tests (verify contracts)
│
├── README.md                   # Complete guide
├── QUICKSTART_FOR_QA.md        # 15-minute start
├── PACT_REAL_WORLD_PATTERNS.md # Production patterns
└── START_HERE.md              # This file
```

---

## 🎓 Learning Path

### Path 1: Understand PACT (1-2 hours)

1. Run the tests: `npm run test:all`
2. Read QUICKSTART_FOR_QA.md
3. Inspect the generated pact file: `cat packages/consumer/pacts/*.json | jq`
4. Read README.md sections on "How PACT Works"
5. Try running just consumer or provider tests separately

### Path 2: Adapt to Your Domain (2-3 hours)

1. Complete Path 1
2. Plan your domain model
3. Follow QUICKSTART_FOR_QA.md → "Adapting This Template"
4. Update types.ts with your domain
5. Update endpoints in app.ts
6. Update consumer tests
7. Implement provider endpoints
8. Run tests: `npm run test:all`

### Path 3: Plan Production (1-2 hours)

1. Complete Paths 1 & 2
2. Read PACT_REAL_WORLD_PATTERNS.md
3. Understand the differences between patterns
4. Choose your pattern (Pact Broker recommended)
5. Plan CI/CD integration

---

## 💡 Key Concepts at a Glance

### Consumer-Driven Contracts
```
Frontend (Consumer) says:
  "I need POST /content/case-study 
   with this payload to return a 201"
           ↓
Pact generates a contract file
           ↓
Backend (Provider) verifies:
  "Yes, I can satisfy that"
           ↓
Both can deploy independently
```

### Why PACT?
- ✅ Faster than E2E tests
- ✅ Teams work independently
- ✅ Breaking changes caught early
- ✅ Explicit, versioned contracts

### This Template vs. Production
| Aspect | This Template | Production |
|--------|---------------|-----------|
| Services | Monorepo | Multiple repos |
| Pact storage | Local files | Pact Broker |
| Team coordination | Tight | Loose |
| Scale | 1-2 teams | 10+ teams |
| "Can I Deploy?" | Manual | Automated |

---

## ✅ Verification Checklist

After working through this template, you should be able to:

- [ ] Run consumer tests and generate pacts
- [ ] Run provider tests and verify contracts
- [ ] Understand what a pact file contains
- [ ] Explain consumer-driven contracts
- [ ] Identify when to use matchers vs. hardcoded values
- [ ] Adapt this template to your domain
- [ ] Plan a production PACT deployment
- [ ] Explain monorepo vs. Pact Broker patterns

---

## 🆘 Common Questions

**Q: Where do I start?**
A: Read QUICKSTART_FOR_QA.md first, then run `npm run test:all`

**Q: What if tests fail?**
A: Check the troubleshooting section in README.md

**Q: How do I adapt this to my domain?**
A: Follow step-by-step guide in QUICKSTART_FOR_QA.md → "Adapting This Template"

**Q: What about production?**
A: Read PACT_REAL_WORLD_PATTERNS.md for 5 deployment patterns

**Q: Do I need to understand the Express API?**
A: No, it's just example code. Focus on the PACT concepts.

---

## 📖 External Resources

- **PACT Official**: https://docs.pact.sh
- **Pact JS**: https://github.com/pact-foundation/pact-js
- **Consumer-Driven Contracts**: https://martinfowler.com/articles/consumerDrivenContracts.html
- **Contract Testing Guide**: https://www.testingeducation.org/contract-testing

---

## 🎯 Next Steps

1. ✅ Read QUICKSTART_FOR_QA.md (15 min)
2. ✅ Run `npm run test:all` (1 min)
3. ✅ Inspect the pact file (5 min)
4. ✅ Read README.md → "How PACT Works" (15 min)
5. ✅ Plan adaptation to your domain (30 min)
6. ✅ Read PACT_REAL_WORLD_PATTERNS.md (30 min)
7. ✅ Share with your team!

---

**Ready?** Open QUICKSTART_FOR_QA.md and start! 🚀
