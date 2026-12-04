import { PactV4, MatchersV3 } from '@pact-foundation/pact';
import path from 'path';
import { KainosWebsiteClient } from '../src/websiteContentClient';

/**
 * Consumer PACT tests for the Kainos Website Content API
 * 
 * These tests define the contract between the frontend application and the
 * backend content API. By running these tests, we generate a pact file that
 * documents exactly what interactions the frontend expects from the backend.
 * 
 * The backend team then verifies their implementation against this contract,
 * ensuring compatibility without both services needing to run simultaneously.
 * 
 * Note: This contract is intentionally lenient, following Postel's law:
 * "Be strict in what you send, lenient in what you accept."
 * We only assert on fields the consumer actually uses, allowing the provider
 * freedom to change other fields.
 */
const pact = new PactV4({
  consumer: 'KainosWebsiteFrontend',
  provider: 'KainosWebsiteContentAPI',
  dir: path.resolve(process.cwd(), 'pacts'),
});

describe('Kainos Website Consumer Pact Tests', () => {
  describe('Case Study Management', () => {
    it('should publish a case study successfully', async () => {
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
              industry: 'Retail',
              description: 'Modernized legacy POS system to cloud-based e-commerce platform',
              technologies: ['AWS', 'TypeScript', 'React', 'Node.js'],
              outcome: 'Increased online sales by 150%, reduced system downtime by 95%',
              publishedDate: '2024-01-15',
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: MatchersV3.regex(/^\w+$/, 'abc123'),
                title: MatchersV3.string('Digital Transformation for Retail Client'),
                lastUpdated: MatchersV3.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/, '2024-01-15T10:00:00Z'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          const result = await client.publishCaseStudy({
            title: 'Digital Transformation for Retail Client',
            client: 'Major Retail Chain',
            industry: 'Retail',
            description: 'Modernized legacy POS system to cloud-based e-commerce platform',
            technologies: ['AWS', 'TypeScript', 'React', 'Node.js'],
            outcome: 'Increased online sales by 150%, reduced system downtime by 95%',
            publishedDate: '2024-01-15',
          });

          expect(result.id).toBeTruthy();
          expect(result.title).toBe('Digital Transformation for Retail Client');
          expect(result.lastUpdated).toBeTruthy();
        });
    });

    it('should fail when required case study fields are missing', async () => {
      await pact
        .addInteraction()
        .given('case study creation is allowed')
        .uponReceiving('a request to publish a case study with missing fields')
        .withRequest('POST', '/content/case-study', (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              title: '',
              client: '',
              industry: '',
              description: '',
              technologies: [],
              outcome: '',
              publishedDate: '',
            });
        })
        .willRespondWith(400, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: false,
              error: MatchersV3.string('Validation failed'),
              errors: MatchersV3.eachLike({
                field: MatchersV3.string('field'),
                message: MatchersV3.string('required'),
              }),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          await expect(
            client.publishCaseStudy({
              title: '',
              client: '',
              industry: '',
              description: '',
              technologies: [],
              outcome: '',
              publishedDate: '',
            })
          ).rejects.toThrow('Case study publication failed');
        });
    });
  });

  describe('Team Member Management', () => {
    it('should add a team member successfully', async () => {
      await pact
        .addInteraction()
        .given('team member creation is allowed')
        .uponReceiving('a request to add a team member')
        .withRequest('POST', '/content/team-member', (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              firstName: 'Sarah',
              lastName: 'Johnson',
              role: 'Senior Software Architect',
              department: 'Engineering',
              bio: 'Expert in cloud architecture and system design with 12 years of experience',
              email: 'sarah.johnson@kainos.com',
              publishedDate: '2024-01-10',
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: MatchersV3.regex(/^\w+$/, 'team001'),
                firstName: MatchersV3.string('Sarah'),
                role: MatchersV3.string('Senior Software Architect'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          const result = await client.addTeamMember({
            firstName: 'Sarah',
            lastName: 'Johnson',
            role: 'Senior Software Architect',
            department: 'Engineering',
            bio: 'Expert in cloud architecture and system design with 12 years of experience',
            email: 'sarah.johnson@kainos.com',
            publishedDate: '2024-01-10',
          });

          expect(result.id).toBeTruthy();
          expect(result.firstName).toBe('Sarah');
          expect(result.role).toBe('Senior Software Architect');
        });
    });

    it('should fail when required team member fields are missing', async () => {
      await pact
        .addInteraction()
        .given('team member creation is allowed')
        .uponReceiving('a request to add a team member with missing fields')
        .withRequest('POST', '/content/team-member', (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              firstName: '',
              lastName: '',
              role: '',
              department: '',
              bio: '',
              email: '',
              publishedDate: '',
            });
        })
        .willRespondWith(400, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: false,
              error: MatchersV3.string('Validation failed'),
              errors: MatchersV3.eachLike({
                field: MatchersV3.string('field'),
                message: MatchersV3.string('required'),
              }),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          await expect(
            client.addTeamMember({
              firstName: '',
              lastName: '',
              role: '',
              department: '',
              bio: '',
              email: '',
              publishedDate: '',
            })
          ).rejects.toThrow('Team member addition failed');
        });
    });

    it('should retrieve an existing team member by ID', async () => {
      await pact
        .addInteraction()
        .given('a team member with ID team-001 exists')
        .uponReceiving('a request to retrieve a team member by ID')
        .withRequest('GET', '/content/team-001')
        .willRespondWith(200, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: 'team-001',
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          const result = await client.getContent('team-001');

          expect(result.id).toBe('team-001');
          expect(result).toBeDefined();
        });
    });
  });

  describe('Blog Article Management', () => {
    it('should publish a blog article successfully', async () => {
      await pact
        .addInteraction()
        .given('blog article creation is allowed')
        .uponReceiving('a request to publish a blog article')
        .withRequest('POST', '/content/blog-article', (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              title: 'Best Practices in Contract Testing',
              author: 'Mike Chen',
              category: 'QA',
              content: 'Contract testing enables teams to verify API compatibility without full end-to-end tests...',
              tags: ['testing', 'contracts', 'pact', 'qa'],
              publishedDate: '2024-02-01',
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: MatchersV3.regex(/^\w+$/, 'blog001'),
                title: MatchersV3.string('Best Practices in Contract Testing'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          const result = await client.publishBlogArticle({
            title: 'Best Practices in Contract Testing',
            author: 'Mike Chen',
            category: 'QA',
            content: 'Contract testing enables teams to verify API compatibility without full end-to-end tests...',
            tags: ['testing', 'contracts', 'pact', 'qa'],
            publishedDate: '2024-02-01',
          });

          expect(result.id).toBeTruthy();
          expect(result.title).toBe('Best Practices in Contract Testing');
        });
    });

    it('should fail when required blog article fields are missing', async () => {
      await pact
        .addInteraction()
        .given('blog article creation is allowed')
        .uponReceiving('a request to publish a blog article with missing fields')
        .withRequest('POST', '/content/blog-article', (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              title: '',
              author: '',
              category: '',
              content: '',
              tags: [],
              publishedDate: '',
            });
        })
        .willRespondWith(400, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: false,
              error: MatchersV3.string('Validation failed'),
              errors: MatchersV3.eachLike({
                field: MatchersV3.string('field'),
                message: MatchersV3.string('required'),
              }),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          await expect(
            client.publishBlogArticle({
              title: '',
              author: '',
              category: '',
              content: '',
              tags: [],
              publishedDate: '',
            })
          ).rejects.toThrow('Blog article publication failed');
        });
    });

    it('should retrieve an existing blog article by ID', async () => {
      await pact
        .addInteraction()
        .given('a blog article with ID blog-001 exists')
        .uponReceiving('a request to retrieve a blog article by ID')
        .withRequest('GET', '/content/blog-001')
        .willRespondWith(200, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: 'blog-001',
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          const result = await client.getContent('blog-001');

          expect(result.id).toBe('blog-001');
          expect(result).toBeDefined();
        });
    });
  });

  describe('Content Retrieval', () => {
    it('should retrieve an existing case study by ID', async () => {
      await pact
        .addInteraction()
        .given('a case study with ID case-study-001 exists')
        .uponReceiving('a request to retrieve a case study by ID')
        .withRequest('GET', '/content/case-study-001')
        .willRespondWith(200, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: 'case-study-001',
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          const result = await client.getContent('case-study-001');

          expect(result.id).toBe('case-study-001');
          expect(result).toBeDefined();
        });
    });

    it('should return 404 when content does not exist', async () => {
      await pact
        .addInteraction()
        .given('no content exists with ID non-existent-id')
        .uponReceiving('a request to retrieve non-existent content')
        .withRequest('GET', '/content/non-existent-id')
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
          await expect(client.getContent('non-existent-id')).rejects.toThrow('Content not found');
        });
    });
  });
});
