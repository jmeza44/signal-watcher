import { PrismaClient, TermType, Severity, EventStatus, WatchTerm } from '../src/generated/prisma';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Check if data already exists to prevent duplicates
  const existingWatchLists = await prisma.watchList.count();
  if (existingWatchLists > 0) {
    console.log('📋 Database already contains data. Skipping seed...');
    return;
  }

  // Create sample watch lists
  const brandWatchList = await prisma.watchList.create({
    data: {
      name: 'Brand Protection',
      description: 'Monitor for brand mentions and typosquatting domains',
      isActive: true,
    },
  });

  const domainWatchList = await prisma.watchList.create({
    data: {
      name: 'Domain Monitoring',
      description: 'Track suspicious domain registrations',
      isActive: true,
    },
  });

  // Create sample watch terms
  const brandTermsData = [
    {
      term: 'Example Corp',
      termType: TermType.BRAND,
      watchListId: brandWatchList.id,
      isActive: true,
    },
    {
      term: 'ExampleCorp',
      termType: TermType.BRAND,
      watchListId: brandWatchList.id,
      isActive: true,
    },
    {
      term: 'example.com',
      termType: TermType.DOMAIN,
      watchListId: brandWatchList.id,
      isActive: true,
    },
    {
      term: 'support@example.com',
      termType: TermType.EMAIL,
      watchListId: brandWatchList.id,
      isActive: true,
    },
  ];

  const domainTermsData = [
    {
      term: 'bank',
      termType: TermType.KEYWORD,
      watchListId: domainWatchList.id,
      isActive: true,
    },
    {
      term: 'secure',
      termType: TermType.KEYWORD,
      watchListId: domainWatchList.id,
      isActive: true,
    },
    {
      term: 'login',
      termType: TermType.KEYWORD,
      watchListId: domainWatchList.id,
      isActive: true,
    },
    {
      term: '^.*-bank\\.com$',
      termType: TermType.REGEX,
      watchListId: domainWatchList.id,
      isActive: true,
    },
  ];

  // Create terms
  const createdBrandTerms: WatchTerm[] = [];
  for (const termData of brandTermsData) {
    const term = await prisma.watchTerm.create({ data: termData });
    createdBrandTerms.push(term);
  }

  const createdDomainTerms: WatchTerm[] = [];
  for (const termData of domainTermsData) {
    const term = await prisma.watchTerm.create({ data: termData });
    createdDomainTerms.push(term);
  }

  // Create sample events
  const event1CorrelationId = `trace-seed-001`;
  const event2CorrelationId = `trace-seed-002`;

  const event1 = await prisma.event.create({
    data: {
      title: 'Suspicious Domain Registration',
      description: 'New domain registered that closely resembles monitored brand',
      source: 'domain_monitor',
      correlationId: event1CorrelationId,
      severity: Severity.HIGH,
      status: EventStatus.PROCESSED,
      watchListId: brandWatchList.id,
      rawData: {
        domain: 'examp1e.com',
        registrar: 'GoDaddy',
        registrationDate: '2024-01-15T10:30:00Z',
        registrantCountry: 'US',
        nameservers: ['ns1.example.net', 'ns2.example.net'],
      },
      aiSummary: 'A domain closely resembling "example.com" was registered with character substitution (1 instead of l). This is a common typosquatting technique.',
      aiClassification: 'High severity due to visual similarity to monitored brand and potential for user confusion.',
      aiRecommendation: 'Consider immediate takedown request or monitoring for active use. Review for phishing indicators.',
      aiProcessedAt: new Date(),
    },
  });

  const event2 = await prisma.event.create({
    data: {
      title: 'Banking-related Domain Alert',
      description: 'New domain contains banking-related keywords',
      source: 'keyword_monitor',
      correlationId: event2CorrelationId,
      severity: Severity.MEDIUM,
      status: EventStatus.PENDING,
      watchListId: domainWatchList.id,
      rawData: {
        domain: 'secure-banking-portal.net',
        registrar: 'Namecheap',
        registrationDate: '2024-01-16T14:22:00Z',
        registrantCountry: 'RU',
        nameservers: ['dns1.hosting.com', 'dns2.hosting.com'],
      },
    },
  });

  // Create AI processing logs
  await prisma.aIProcessingLog.create({
    data: {
      eventId: event1.id,
      provider: 'openai',
      model: 'gpt-4',
      prompt: 'Analyze this domain registration for security threats: examp1e.com registered on 2024-01-15. Original monitored domain: example.com',
      response: 'This appears to be a typosquatting attempt using character substitution (1 instead of l). High risk for phishing.',
      tokensUsed: 150,
      processingTime: 1250,
      correlationId: event1.correlationId,
    },
  });

  // Create term matches
  const brandTerm = createdBrandTerms.find(t => t.term === 'example.com');
  const bankingTerm = createdDomainTerms.find(t => t.term === 'bank');
  const secureTerm = createdDomainTerms.find(t => t.term === 'secure');

  if (brandTerm) {
    await prisma.eventTermMatch.create({
      data: {
        eventId: event1.id,
        termId: brandTerm.id,
        matchType: 'similarity',
      },
    });
  }

  if (bankingTerm) {
    await prisma.eventTermMatch.create({
      data: {
        eventId: event2.id,
        termId: bankingTerm.id,
        matchType: 'keyword',
      },
    });
  }

  if (secureTerm) {
    await prisma.eventTermMatch.create({
      data: {
        eventId: event2.id,
        termId: secureTerm.id,
        matchType: 'keyword',
      },
    });
  }

  console.log('✅ Database seeded successfully!');
  console.log(`📊 Created:`);
  console.log(`   - ${2} watch lists`);
  console.log(`   - ${brandTermsData.length + domainTermsData.length} watch terms`);
  console.log(`   - ${2} events`);
  console.log(`   - ${1} AI processing log`);
  console.log(`   - ${3} term matches`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
