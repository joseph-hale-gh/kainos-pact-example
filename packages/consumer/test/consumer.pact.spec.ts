import { PactV4, Matchers } from '@pact-foundation/pact';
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
        .given('provider is ready')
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
                id: Matchers.regex(/^\w+$/, 'abc123'),
                title: 'Digital Transformation for Retail Client',
                client: 'Major Retail Chain',
                industry: 'Retail',
                description: 'Modernized legacy POS system to cloud-based e-commerce platform',
                technologies: Matchers.eachLike('AWS'),
                outcome: 'Increased online sales by 150%, reduced system downtime by 95%',
                publishedDate: '2024-01-15',
                lastUpdated: Matchers.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?/, '2024-01-15T10:00:00Z'),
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
        .given('provider is ready')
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
              error: 'Validation failed',
              errors: Matchers.eachLike({
                field: Matchers.string('field'),
                message: Matchers.string('required'),
              }),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new KainosWebsiteClient(mockServer.url);
          let errorThrown = false;
          try {
            await client.publishCaseStudy({
              title: '',
              client: '',
              industry: '',
              description: '',
              technologies: [],
              outcome: '',
              publishedDate: '',
            });
          } catch (error) {
            errorThrown = true;
            expect(error).toBeTruthy();
          }
          expect(errorThrown).toBe(true);
        });
    });
  });

  describe('Team Member Management', () => {
    it('should add a team member successfully', async () => {
      await pact
        .addInteraction()
        .given('provider is ready')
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
                id: Matchers.regex(/^\w+$/, 'team001'),
                firstName: 'Sarah',
                lastName: 'Johnson',
                role: 'Senior Software Architect',
                department: 'Engineering',
                bio: 'Expert in cloud architecture and system design with 12 years of experience',
                email: 'sarah.johnson@kainos.com',
                publishedDate: '2024-01-10',
                lastUpdated: Matchers.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?/, '2024-01-10T10:00:00Z'),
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
  });

  describe('Blog Article Management', () => {
    it('should publish a blog article successfully', async () => {
      await pact
        .addInteraction()
        .given('provider is ready')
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
                id: Matchers.regex(/^\w+$/, 'blog001'),
                title: 'Best Practices in Contract Testing',
                author: 'Mike Chen',
                category: 'QA',
                content: 'Contract testing enables teams to verify API compatibility without full end-to-end tests...',
                tags: Matchers.eachLike('testing'),
                publishedDate: '2024-02-01',
                lastUpdated: Matchers.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?/, '2024-02-01T10:00:00Z'),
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
  });

  describe('Content Retrieval', () => {
    it('should retrieve an existing case study by ID', async () => {
      await pact
        .addInteraction()
        .given('a case study exists')
        .uponReceiving('a request to retrieve a case study by ID')
        .withRequest('GET', '/content/case-study-001')
        .willRespondWith(200, (builder) => {
          builder
            .headers({ 'Content-Type': 'application/json' })
            .jsonBody({
              success: true,
              data: {
                id: 'case-study-001',
                title: Matchers.string('Digital Transformation for Retail Client'),
                client: Matchers.string('Major Retail Chain'),
                industry: Matchers.string('Retail'),
                description: Matchers.string('Modernized legacy POS system to cloud-based e-commerce platform'),
                technologies: Matchers.eachLike('AWS'),
                outcome: Matchers.string('Increased online sales by 150%, reduced system downtime by 95%'),
                publishedDate: Matchers.regex(/^\d{4}-\d{2}-\d{2}$/, '2024-01-15'),
                lastUpdated: Matchers.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?/, '2024-01-15T10:00:00Z'),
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
        .given('no content exists')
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
          let errorThrown = false;
          try {
            await client.getContent('non-existent-id');
          } catch (error) {
            errorThrown = true;
            expect(error).toBeTruthy();
          }
          expect(errorThrown).toBe(true);
        });
    });
  });
});
