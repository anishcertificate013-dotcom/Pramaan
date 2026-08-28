import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const app = Fastify({
  logger: true
});

// Enable CORS
await app.register(cors, {
  origin: true
});

// Health check
app.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Get all cases
app.get('/api/cases', async (request, reply) => {
  const cases = await prisma.case.findMany({
    include: {
      violations: true,
      images: true,
      assessment: true,
      createdBy: true,
      assignedTo: true
    },
    orderBy: { createdAt: 'desc' }
  });
  return cases;
});

// Get single case
app.get<{ Params: { id: string } }>('/api/cases/:id', async (request, reply) => {
  const { id } = request.params;
  const case_ = await prisma.case.findUnique({
    where: { id },
    include: {
      violations: true,
      images: true,
      assessment: true,
      createdBy: true,
      assignedTo: true
    }
  });
  
  if (!case_) {
    return reply.code(404).send({ error: 'Case not found' });
  }
  
  return case_;
});

// Create new case
app.post<{ Body: any }>('/api/cases', async (request, reply) => {
  const data = request.body;
  
  const case_ = await prisma.case.create({
    data: {
      caseNumber: data.caseNumber,
      productName: data.productName,
      manufacturer: data.manufacturer,
      gtin: data.gtin,
      batchNumber: data.batchNumber,
      priority: data.priority || 'MEDIUM',
      status: 'PENDING',
      createdById: data.createdById,
      violations: {
        create: data.violations || []
      },
      images: {
        create: data.evidence || []
      }
    },
    include: {
      violations: true,
      images: true
    }
  });
  
  return reply.code(201).send(case_);
});

// Update case status
app.patch<{ Params: { id: string }; Body: any }>('/api/cases/:id', async (request, reply) => {
  const { id } = request.params;
  const data = request.body;
  
  const case_ = await prisma.case.update({
    where: { id },
    data: {
      status: data.status,
      assignedToId: data.assignedToId,
      legalNotice: data.legalNotice,
      hearingDate: data.hearingDate,
      penalty: data.penalty,
      resolution: data.resolution
    }
  });
  
  return case_;
});

// Scan product image
app.post<{ Body: { imageData: string } }>('/api/scan', async (request, reply) => {
  const { imageData } = request.body;
  
  // In production, this would call the Python ML service
  // For now, return mock results
  return {
    success: true,
    extractedText: 'Sample extracted text...',
    complianceData: {
      genericName: 'Biscuits',
      netQuantity: '100 g',
      retailSalePrice: 'MRP ₹ 25 (incl. of all taxes)',
      dateOfManufacture: '06/2026',
      manufacturer: 'Sample Manufacturer Ltd',
      fssaiLicense: '12345678901234'
    }
  };
});

// Analyze ingredients
app.post<{ Body: { ingredients: string; category: string } }>('/api/analyze/ingredients', async (request, reply) => {
  const { ingredients, category } = request.body;
  
  // In production, this would call the Python ML service
  // For now, return mock results
  return {
    success: true,
    analysis: {
      totalIngredients: 12,
      compliant: 10,
      warnings: 1,
      violations: 1,
      allergens: ['Milk', 'Soy'],
      isVegetarian: true,
      details: [
        { name: 'Sugar', compliant: true },
        { name: 'Artificial Color E102', compliant: false, warning: 'Restricted ingredient' }
      ]
    }
  };
});

// Get analytics
app.get('/api/analytics', async (request, reply) => {
  const totalCases = await prisma.case.count();
  const violations = await prisma.violation.count();
  const pendingCases = await prisma.case.count({ where: { status: 'PENDING' } });
  
  return {
    totalCases,
    violations,
    pendingCases,
    complianceRate: 85.5
  };
});

// Start server
const start = async () => {
  try {
    await app.listen({ port: 3001, host: '0.0.0.0' });
    console.log('API server running on http://localhost:3001');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
