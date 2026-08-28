# 🚀 PRAMAAN 2.0 - Quick Start Guide

## Prerequisites

- Node.js 18+ (LTS recommended)
- PostgreSQL 14+
- Redis 7+
- Python 3.10+ (for ML services)
- Docker (optional, for containerized deployment)

---

## 🏃 Quick Setup

### 1. Clone and Install

```bash
# Navigate to project directory
cd PRAMAAN

# Install Node.js dependencies
npm install

# Install Python dependencies
cd ml
pip install -r requirements.txt
cd ..
```

### 2. Environment Configuration

Create `.env.local` in the root:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/pramaan"

# Redis
REDIS_URL="redis://localhost:6379"

# Google OAuth (for authentication)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Google Cloud Vision API (for OCR)
GOOGLE_APPLICATION_CREDENTIALS="./credentials.json"

# Azure Computer Vision (optional, for better OCR)
AZURE_VISION_KEY="your-azure-key"
AZURE_VISION_ENDPOINT="your-azure-endpoint"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### 4. Start Development Servers

```bash
# Start all services (Frontend + Backend + ML)
npm run dev

# Or start individually:
npm run dev:web      # Frontend (port 3000)
npm run dev:api      # Backend API (port 3001)
npm run dev:ml       # ML Services (port 8000)
```

### 5. Access the Application

Open http://localhost:3000 in your browser.

**Demo Login:**
- Email: demo@pramaan.gov.in
- Password: demo123

---

## 📷 Testing Camera Scanning

1. Navigate to `/scan`
2. Click "Start Camera"
3. Point at a product label
4. Click capture
5. View compliance results

**Test Images:** Use sample labels in `/data/samples/`

---

## 🧪 Running Tests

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
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 📚 Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development |
| `npm run build` | Production build |
| `npm run lint` | Run linter |
| `npm run typecheck` | Type checking |
| `npx prisma studio` | Database GUI |

---

## 🔧 Troubleshooting

### Camera not working?
- Ensure HTTPS in production
- Check browser permissions
- Test with `/test-camera` route

### OCR not accurate?
- Check Google Cloud Vision credentials
- Ensure good lighting in photos
- Try preprocessing images

### Database connection issues?
- Verify PostgreSQL is running
- Check connection string in `.env.local`
- Run `npx prisma migrate reset` if needed

---

## 📞 Support

- Documentation: `/docs`
- API Reference: `/api/docs`
- Issues: GitHub Issues

---

**Built with ❤️ for Legal Metrology Compliance**
