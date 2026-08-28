# PRAMAAN 2.0

**P**ackaged commodity **R**egulatory **A**ssessment, **M**onitoring **A**nd **A**udit **N**etwork

प्रमाण — *proof, evidence*

A comprehensive compliance instrument for the **Legal Metrology (Packaged Commodities) Rules, 2011**, read with the **Legal Metrology Act, 2009**. Built for SIH problem statement **SIH26034**.

---

## 🎯 What is PRAMAAN?

PRAMAAN is an AI-powered digital solution for checking compliance of Packaged Commodities under Legal Metrology Rules. It combines:

- **Camera Scanning** - Real-time label capture via laptop/phone camera
- **AI-Powered OCR** - Text extraction from product labels
- **Rule Engine** - 18 versioned compliance rules with three-state logic
- **Food Pathway Analysis** - Ingredient compliance and allergen detection
- **Case Filing** - Automated legal notice generation for violations
- **Surrealist UI** - Immersive, artistic interface design

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- Python 3.10+
- Docker (optional)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd PRAMAAN

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Start database (using Docker)
docker-compose up -d postgres redis

# Run database migrations
cd api && npx prisma migrate dev && cd ..

# Start development servers
npm run dev
```

### Access the Application

Open http://localhost:3000 in your browser.

**Demo Login:**
- Email: demo@pramaan.gov.in
- Password: demo123

---

## 📁 Project Structure

```
PRAMAAN/
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── app/                      # App router pages
│   │   ├── components/               # React components
│   │   │   ├── ui/                   # Surrealist UI components
│   │   │   ├── camera/               # Camera scanning
│   │   │   ├── compliance/           # Compliance display
│   │   │   └── cases/                # Case management
│   │   └── lib/                      # Utilities
│   │
│   └── api/                          # Fastify Backend
│       ├── src/
│       │   ├── server.ts             # Main server
│       │   └── routes/               # API routes
│       └── prisma/
│           └── schema.prisma         # Database schema
│
├── ml/                               # Python ML Services
│   ├── main.py                       # FastAPI application
│   └── services/
│       ├── ocr/                      # OCR services
│       └── compliance/               # Compliance analysis
│
├── engine/                           # Existing PRAMAAN Engine
│   ├── tables.js                     # Statutory schedules
│   ├── ruleset.js                    # 18 versioned rules
│   └── engine.js                     # Rule evaluation
│
├── data/                             # Fixture data
├── styles/                           # CSS styles
├── ui/                               # UI components
├── docker-compose.yml                # Docker configuration
└── package.json                      # Root package
```

---

## 🔧 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animations
- **Three.js** - 3D surreal elements
- **Tesseract.js** - Client-side OCR

### Backend
- **Node.js + Fastify** - High-performance API
- **Prisma ORM** - Database access
- **PostgreSQL** - Primary database
- **Redis** - Caching and queues

### AI/ML
- **Python + FastAPI** - ML services
- **Google Cloud Vision** - OCR
- **Tesseract** - Fallback OCR
- **OpenCV** - Image processing

### Authentication
- **NextAuth.js** - Authentication
- **Google OAuth 2.0** - Social login
- **JWT** - Session management

---

## 📷 Camera Scanning

The camera scanning feature allows real-time label capture:

1. Navigate to `/scan`
2. Click "Start Camera"
3. Point at a product label
4. Click capture
5. View compliance results

### Supported Features
- Real-time preview
- Image preprocessing
- OCR text extraction
- Compliance checking
- Violation detection

---

## 🍎 Food Ingredient Analysis

The pathway analyzer checks:

- **Ingredient Compliance** - FSSAI limits and restrictions
- **Allergen Detection** - Mandatory allergen declarations
- **Vegetarian Verification** - Non-veg ingredient detection
- **Label Accuracy** - Percentage calculations

### Usage

```python
from services.compliance.pathway_analyzer import FoodPathwayAnalyzer

analyzer = FoodPathwayAnalyzer()
results = analyzer.analyze_ingredients(
    "Sugar, Flour, Oil, Milk Powder, E102",
    "confectionery",
    is_vegetarian=True
)
```

---

## 📋 Case Filing System

### Automatic Case Creation

When violations are detected, the system automatically:

1. Creates a case file with unique ID
2. Assigns priority based on severity
3. Generates legal notice
4. Notifies assigned inspector
5. Tracks case status

### Case Status Flow

```
PENDING → UNDER_REVIEW → NOTICE_ISSUED → HEARING_SCHEDULED → RESOLVED
```

### Legal Notice Generation

The system generates notices under:
- **Section 27** - Legal Metrology Act, 2009
- **Rule 6(1)** - Mandatory declarations
- **Rule 7(3)** - Legibility requirements

---

## 🎨 Surrealist UI Design

### Design System

- **Color Palette** - Deep space blacks, ethereal purples, quantum blues
- **Typography** - Archivo for display, JetBrains Mono for data
- **Animations** - Floating orbs, glitch effects, warp transitions
- **Components** - Glowing cards, depth illusions, scanning overlays

### Key Components

- `SurrealCard` - Floating card with depth illusion
- `GlowingOrb` - Animated background elements
- `WarpBackground` - Page transition effects
- `GlitchText` - Violation highlighting

---

## 🧪 Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Python ML tests
cd ml && pytest
```

---

## 🐳 Docker Deployment

```bash
# Build and run all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 📚 API Documentation

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cases` | List all cases |
| POST | `/api/cases` | Create new case |
| PATCH | `/api/cases/:id` | Update case |
| POST | `/api/scan` | Scan product image |
| POST | `/api/analyze/ingredients` | Analyze ingredients |
| GET | `/api/analytics` | Get analytics |

### Example Request

```json
POST /api/analyze/ingredients
{
  "ingredients_text": "Sugar, Flour, Oil, Milk Powder",
  "category": "confectionery",
  "is_vegetarian": true
}
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Legal Metrology Department for domain expertise
- FSSAI for food safety regulations
- Smart India Hackathon for the platform

---

## 📞 Support

- **Documentation**: `/docs`
- **API Reference**: `/api/docs`
- **Issues**: GitHub Issues

---

**Built with ❤️ for Legal Metrology Compliance**

*This is a prototype. It is not legal advice, and it does not replace a Legal Metrology Officer's judgement — it puts a measured, cited, reproducible file in front of one.*
