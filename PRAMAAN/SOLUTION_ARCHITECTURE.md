# PRAMAAN 2.0 - Complete Solution Architecture

## 🎯 Problem Statement
Software System to check compliance of Packaged Commodities under Legal Metrology(Packaged Commodities)Rules, 2011 by scanning products, images and labels

---

## 🚀 Solution Overview

PRAMAAN 2.0 transforms the existing rule engine into a **full-stack, camera-enabled compliance platform** with:

1. **Real-time Camera Scanning** - Laptop camera captures product labels
2. **AI-Powered OCR** - Extracts text, measurements, and compliance data
3. **Food Ingredient Pathway Analysis** - Detects ingredient compliance and FSSAI requirements
4. **Automated Case Filing** - Generates legal case files for violations
5. **Surrealist UI/UX** - Immersive, artistic interface design
6. **Secure Authentication** - Google OAuth + role-based access
7. **Evidence-Grade Documentation** - SHA-256 hashed, court-admissible records

---

## 🏗️ Tech Stack

### Frontend (Surrealist UI)
```
├── Next.js 14 (App Router)
├── React 18 + TypeScript
├── Tailwind CSS + Framer Motion
├── Three.js (3D surreal elements)
├── Tesseract.js (Client-side OCR)
├── WebRTC (Camera access)
├── shadcn/ui (Base components)
└── Zustand (State management)
```

### Backend
```
├── Node.js + Fastify (API server)
├── Python FastAPI (AI/ML services)
├── PostgreSQL (Primary database)
├── Redis (Caching + Queue)
├── Prisma ORM (Database access)
└── Bull (Job queue for processing)
```

### AI/ML Services
```
├── Google Cloud Vision (OCR)
├── Azure Computer Vision (Label detection)
├── Tesseract.js (Fallback OCR)
├── spaCy/NLTK (NLP for compliance)
├── OpenCV (Image preprocessing)
└── Custom YOLO model (Product detection)
```

### Authentication & Security
```
├── NextAuth.js (Authentication)
├── Google OAuth 2.0
├── JWT tokens (Session management)
├── bcrypt (Password hashing)
└── Rate limiting + CSRF protection
```

### Infrastructure
```
├── Docker + Docker Compose
├── AWS/GCP (Cloud hosting)
├── S3 (File storage)
├── CloudFront (CDN)
└── GitHub Actions (CI/CD)
```

---

## 📁 Project Structure

```
pramaan-2.0/
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx    # Surreal login page
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx        # Dashboard layout
│   │   │   │   ├── page.tsx          # Main dashboard
│   │   │   │   ├── scan/
│   │   │   │   │   └── page.tsx      # Camera scanning interface
│   │   │   │   ├── cases/
│   │   │   │   │   ├── page.tsx      # Case list
│   │   │   │   │   └── [id]/page.tsx # Case details
│   │   │   │   ├── products/
│   │   │   │   │   └── page.tsx      # Product database
│   │   │   │   ├── rules/
│   │   │   │   │   └── page.tsx      # Rules engine viewer
│   │   │   │   └── analytics/
│   │   │   │       └── page.tsx      # Compliance analytics
│   │   │   └── api/
│   │   │       ├── auth/[...nextauth]/route.ts
│   │   │       ├── scan/route.ts
│   │   │       ├── cases/route.ts
│   │   │       └── compliance/route.ts
│   │   ├── components/
│   │   │   ├── ui/                   # Surrealist UI components
│   │   │   │   ├── SurrealButton.tsx
│   │   │   │   ├── SurrealCard.tsx
│   │   │   │   ├── FloatingLabel.tsx
│   │   │   │   ├── GlowingOrb.tsx
│   │   │   │   └── WarpBackground.tsx
│   │   │   ├── camera/
│   │   │   │   ├── CameraCapture.tsx
│   │   │   │   ├── ImagePreview.tsx
│   │   │   │   └── OCRResults.tsx
│   │   │   ├── compliance/
│   │   │   │   ├── ComplianceGauge.tsx
│   │   │   │   ├── ViolationCard.tsx
│   │   │   │   └── RuleIndicator.tsx
│   │   │   └── cases/
│   │   │       ├── CaseForm.tsx
│   │   │       ├── CaseTimeline.tsx
│   │   │       └── EvidenceViewer.tsx
│   │   ├── lib/
│   │   │   ├── auth.ts               # NextAuth config
│   │   │   ├── prisma.ts             # Prisma client
│   │   │   └── pramaan-engine.ts     # Browser engine wrapper
│   │   └── styles/
│   │       └── surreal.css           # Surrealism animations
│   │
│   └── api/                          # Fastify Backend
│       ├── src/
│       │   ├── server.ts
│       │   ├── routes/
│       │   │   ├── auth.ts
│       │   │   ├── scan.ts
│       │   │   ├── cases.ts
│       │   │   ├── products.ts
│       │   │   └── compliance.ts
│       │   ├── services/
│       │   │   ├── ocr.service.ts
│       │   │   ├── compliance.service.ts
│       │   │   ├── case.service.ts
│       │   │   ├── evidence.service.ts
│       │   │   └── email.service.ts
│       │   └── utils/
│       │       ├── sha256.ts
│       │       └── validators.ts
│       └── prisma/
│           └── schema.prisma
│
├── ml/                               # Python AI Services
│   ├── services/
│   │   ├── ocr/
│   │   │   ├── google_vision.py
│   │   │   ├── azure_vision.py
│   │   │   └── tesseract_fallback.py
│   │   ├── detection/
│   │   │   ├── product_detector.py
│   │   │   ├── label_segmenter.py
│   │   │   └── ingredient_extractor.py
│   │   └── compliance/
│   │       ├── food_safety.py
│   │       ├── fssai_validator.py
│   │       └── pathway_analyzer.py
│   ├── models/
│   │   └── yolo_products.pt
│   ├── requirements.txt
│   └── Dockerfile
│
├── engine/                           # Existing PRAMAAN Engine
│   ├── tables.js
│   ├── ruleset.js
│   └── engine.js
│
├── docker-compose.yml
├── package.json
├── turbo.json                        # Turborepo config
└── README.md
```

---

## 🎨 Surrealist UI Design System

### Color Palette
```css
:root {
  /* Deep space blacks */
  --void: #0a0a0f;
  --abyss: #12121a;
  
  /* Ethereal purples */
  --nebula: #7c3aed;
  --cosmos: #a855f7;
  
  /* Quantum blues */
  --quantum: #3b82f6;
  --infinity: #06b6d4;
  
  /* Warning/Compliance colors */
  --violation: #ef4444;      /* Critical breach */
  --caution: #f59e0b;        /* Major issue */
  --compliant: #10b981;      /* All clear */
  
  /* Surreal accents */
  --glitch: #ec4899;
  --dream: #8b5cf6;
}
```

### Component Design
```tsx
// SurrealCard - Floating card with depth illusion
const SurrealCard = ({ children, severity }) => (
  <motion.div
    className="relative overflow-hidden rounded-2xl"
    style={{
      background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,182,212,0.1))',
      boxShadow: `
        0 25px 50px -12px rgba(0,0,0,0.5),
        0 0 100px rgba(124,58,237,0.2),
        inset 0 1px 0 rgba(255,255,255,0.1)
      `
    }}
    whileHover={{ scale: 1.02, rotateX: 5 }}
    transition={{ type: 'spring', stiffness: 300 }}
  >
    {/* Animated gradient border */}
    <div className="absolute inset-0 bg-gradient-to-r from-nebula via-cosmos to-quantum opacity-20" />
    <div className="relative z-10 p-6">{children}</div>
  </motion.div>
);
```

### Animations
```css
/* Floating particles background */
@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

/* Glitch effect for violations */
@keyframes glitch {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}

/* Warp transition between pages */
@keyframes warp {
  0% { transform: perspective(1000px) rotateY(0deg); }
  100% { transform: perspective(1000px) rotateY(360deg); }
}
```

---

## 📷 Camera Scanning System

### Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    CAMERA SCANNING FLOW                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │   WebRTC     │───▶│  Image       │───▶│  Preprocess  │   │
│  │   Camera     │    │  Capture     │    │  (OpenCV)    │   │
│  └──────────────┘    └──────────────┘    └──────────────┘   │
│                                                  │           │
│                                                  ▼           │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │  PRAMAAN     │◀───│  Compliance  │◀───│  OCR + NLP   │   │
│  │  Engine      │    │  Analysis    │    │  Extraction  │   │
│  └──────────────┘    └──────────────┘    └──────────────┘   │
│         │                   │                                │
│         ▼                   ▼                                │
│  ┌──────────────┐    ┌──────────────┐                       │
│  │  Findings    │    │  Case File   │                       │
│  │  Report      │    │  Generation  │                       │
│  └──────────────┘    └──────────────┘                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Camera Component
```tsx
'use client';
import { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function CameraCapture({ onCapture, onScanComplete }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      }
    } catch (err) {
      console.error('Camera access denied:', err);
    }
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/jpeg', 0.95);
    setCapturedImage(imageData);
    onCapture?.(imageData);
  }, [onCapture]);

  const analyzeImage = useCallback(async () => {
    if (!capturedImage) return;
    
    setScanProgress(10);
    
    // Step 1: Preprocess image
    const preprocessed = await preprocessImage(capturedImage);
    setScanProgress(30);
    
    // Step 2: OCR extraction
    const ocrResults = await extractText(preprocessed);
    setScanProgress(60);
    
    // Step 3: Parse compliance data
    const complianceData = parseComplianceFields(ocrResults);
    setScanProgress(80);
    
    // Step 4: Run PRAMAAN engine
    const assessment = await runPramaanEngine(complianceData);
    setScanProgress(100);
    
    onScanComplete?.({
      image: capturedImage,
      ocr: ocrResults,
      compliance: complianceData,
      assessment: assessment
    });
  }, [capturedImage, onScanComplete]);

  return (
    <div className="relative">
      {/* Surreal camera interface */}
      <motion.div
        className="relative overflow-hidden rounded-3xl"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(124,58,237,0.2) 0%, transparent 70%)',
          boxShadow: '0 0 100px rgba(124,58,237,0.3)'
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full rounded-3xl"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Scanning overlay */}
        <AnimatePresence>
          {isStreaming && !capturedImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* Animated scan lines */}
              <motion.div
                className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-nebula to-transparent"
                animate={{ y: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              
              {/* Corner brackets */}
              <div className="absolute inset-8 pointer-events-none">
                <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-nebula" />
                <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-nebula" />
                <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-nebula" />
                <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-nebula" />
              </div>
              
              {/* Capture button */}
              <motion.button
                onClick={captureFrame}
                className="absolute bottom-8 w-20 h-20 rounded-full bg-nebula/30 border-4 border-nebula"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Progress indicator */}
        {scanProgress > 0 && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-2 bg-abyss"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: scanProgress / 100 }}
            style={{ transformOrigin: 'left' }}
          />
        )}
      </motion.div>
    </div>
  );
}
```

---

## 🔐 Authentication System

### NextAuth Configuration
```typescript
// apps/web/lib/auth.ts
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      // Add user role to session
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { role: true, department: true }
      });
      
      session.user.role = dbUser?.role || 'inspector';
      session.user.department = dbUser?.department;
      
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    }
  },
  pages: {
    signIn: '/login',  // Custom surreal login page
  }
});

// Middleware for protected routes
export { auth as middleware } from 'next-auth';

export const config = {
  matcher: ['/dashboard/:path*', '/scan/:path*', '/cases/:path*']
};
```

### Surreal Login Page
```tsx
// apps/web/app/(auth)/login/page.tsx
'use client';
import { signIn } from 'next-auth/react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-void relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-64 h-64 rounded-full"
            style={{
              background: `radial-gradient(circle, ${
                ['rgba(124,58,237,0.3)', 'rgba(6,182,212,0.3)', 'rgba(168,85,247,0.3)'][i % 3]
              } 0%, transparent 70%)`,
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 3) * 20}%`
            }}
            animate={{
              x: [0, 30, -20, 0],
              y: [0, -40, 20, 0],
              scale: [1, 1.2, 0.9, 1]
            }}
            transition={{
              duration: 8 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md p-8 rounded-3xl"
        style={{
          background: 'linear-gradient(135deg, rgba(18,18,26,0.9), rgba(10,10,15,0.95))',
          boxShadow: '0 0 100px rgba(124,58,237,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)'
        }}
      >
        {/* Logo */}
        <motion.div 
          className="text-center mb-8"
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          <h1 className="text-5xl font-bold bg-gradient-to-r from-nebula to-quantum bg-clip-text text-transparent">
            PRAMAAN
          </h1>
          <p className="text-gray-400 mt-2">Legal Metrology Compliance</p>
        </motion.div>

        {/* Google Sign In */}
        <motion.button
          onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          className="w-full py-4 px-6 rounded-xl flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="font-medium">Sign in with Google</span>
        </motion.button>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-white/20" />
          <span className="text-gray-500 text-sm">or</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-white/20" />
        </div>

        {/* Demo access */}
        <motion.button
          onClick={() => signIn('credentials', { 
            email: 'demo@pramaan.gov.in',
            password: 'demo123',
            callbackUrl: '/dashboard'
          })}
          className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-nebula to-quantum text-white font-medium"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Demo Inspector Access
        </motion.button>
      </motion.div>
    </div>
  );
}
```

---

## 📋 Case Filing System

### Database Schema
```prisma
// apps/api/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  role          Role      @default(INSPECTOR)
  department    String?
  cases         Case[]
  assessments   Assessment[]
  accounts      Account[]
  sessions      Session[]
}

enum Role {
  ADMIN
  INSPECTOR
  AUDITOR
  VIEWER
}

model Case {
  id              String   @id @default(cuid())
  caseNumber      String   @unique
  status          CaseStatus @default(PENDING)
  priority        Priority @default(MEDIUM)
  
  // Product details
  productName     String
  manufacturer    String
  gtin            String?
  batchNumber     String?
  
  // Violations
  violations      Violation[]
  
  // Evidence
  images          Evidence[]
  assessment      Assessment?
  
  // Legal
  legalNotice     String?
  hearingDate     DateTime?
  penalty         Decimal?
  resolution      String?
  
  // Audit
  createdBy       User     @relation(fields: [createdBy], references: [id])
  assignedTo      User?    @relation(fields: [assignedTo], references: [id])
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([status])
  @@index([caseNumber])
}

enum CaseStatus {
  PENDING
  UNDER_REVIEW
  NOTICE_ISSUED
  HEARING_SCHEDULED
  RESOLVED
  APPEALED
  CLOSED
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

model Violation {
  id            String   @id @default(cuid())
  case          Case     @relation(fields: [caseId], references: [id])
  caseId        String
  
  ruleId        String
  ruleCite      String
  title         String
  description   String
  severity      String
  
  // Evidence
  finding       String
  remedy        String
  evidence      Json?
  
  createdAt     DateTime @default(now())
}

model Evidence {
  id            String   @id @default(cuid())
  case          Case     @relation(fields: [caseId], references: [id])
  caseId        String
  
  type          EvidenceType
  imageUrl      String
  originalUrl   String?
  
  // OCR data
  extractedText String?
  ocrConfidence Float?
  
  // Compliance data
  complianceData Json?
  
  // Integrity
  sha256Hash    String
  timestamp     DateTime @default(now())
  
  @@index([caseId])
}

enum EvidenceType {
  LABEL_PHOTO
  PRODUCT_PHOTO
  SCREENSHOT
  DOCUMENT
}

model Assessment {
  id            String   @id @default(cuid())
  case          Case     @relation(fields: [caseId], references: [id])
  caseId        String   @unique
  
  recordId      String
  rulesetId     String
  rulesetVersion String
  
  score         Int
  assurance     Int
  verdict       String
  
  findings      Json
  passed        Json
  indeterminate Json
  
  sha256Hash    String
  assessedAt    DateTime @default(now())
  assessedBy    User     @relation(fields: [assessedBy], references: [id])
  assessedById  String
}

model Product {
  id            String   @id @default(cuid())
  gtin          String?  @unique
  name          String
  genericName   String?
  manufacturer  String
  category      String?
  
  // Compliance history
  assessments   Assessment[]
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

### Case Service
```typescript
// apps/api/src/services/case.service.ts
import { PrismaClient, CaseStatus, Priority } from '@prisma/client';
import { nanoid } from 'nanoid';
import { sendEmail } from './email.service';

const prisma = new PrismaClient();

export class CaseService {
  async createCase(data: CreateCaseInput) {
    const caseNumber = `LMPC-${new Date().getFullYear()}-${nanoid(6).toUpperCase()}`;
    
    // Determine priority based on violations
    const priority = this.calculatePriority(data.violations);
    
    // Create case with violations
    const case_ = await prisma.case.create({
      data: {
        caseNumber,
        productName: data.productName,
        manufacturer: data.manufacturer,
        gtin: data.gtin,
        batchNumber: data.batchNumber,
        priority,
        status: CaseStatus.PENDING,
        createdById: data.createdById,
        assignedToId: data.assignedToId,
        violations: {
          create: data.violations.map(v => ({
            ruleId: v.ruleId,
            ruleCite: v.ruleCite,
            title: v.title,
            description: v.finding,
            severity: v.severity,
            finding: v.finding,
            remedy: v.remedy,
            evidence: v.evidence
          }))
        },
        images: {
          create: data.evidence.map(e => ({
            type: e.type,
            imageUrl: e.imageUrl,
            originalUrl: e.originalUrl,
            extractedText: e.extractedText,
            ocrConfidence: e.ocrConfidence,
            complianceData: e.complianceData,
            sha256Hash: e.sha256Hash
          }))
        },
        assessment: data.assessment ? {
          create: {
            recordId: data.assessment.recordId,
            rulesetId: data.assessment.rulesetId,
            rulesetVersion: data.assessment.rulesetVersion,
            score: data.assessment.score,
            assurance: data.assessment.assurance,
            verdict: data.assessment.verdict,
            findings: data.assessment.findings,
            passed: data.assessment.passed,
            indeterminate: data.assessment.indeterminate,
            sha256Hash: data.assessment.sha256Hash,
            assessedById: data.createdById
          }
        } : undefined
      },
      include: {
        violations: true,
        images: true,
        assessment: true
      }
    });
    
    // Generate legal notice if critical
    if (priority === Priority.CRITICAL) {
      await this.generateLegalNotice(case_);
    }
    
    // Notify assigned inspector
    if (data.assignedToId) {
      await this.notifyInspector(case_);
    }
    
    return case_;
  }
  
  private calculatePriority(violations: ViolationInput[]): Priority {
    const hasCritical = violations.some(v => v.severity === 'critical');
    const hasMajor = violations.some(v => v.severity === 'major');
    
    if (hasCritical) return Priority.CRITICAL;
    if (hasMajor) return Priority.HIGH;
    return Priority.MEDIUM;
  }
  
  async generateLegalNotice(case_: Case) {
    const notice = `
LEGAL NOTICE UNDER LEGAL METROLOGY ACT, 2009
AND LEGAL METROLOGY (PACKAGED COMMODITIES) RULES, 2011

Case Number: ${case_.caseNumber}
Date: ${new Date().toLocaleDateString('en-IN')}

To,
${case_.manufacturer}

Subject: Violation of Legal Metrology (Packaged Commodities) Rules, 2011

Sir/Madam,

This is to inform you that during routine inspection, the following 
violations were detected in your product:

${case_.violations.map((v, i) => `
${i + 1}. ${v.title}
   Rule: ${v.ruleCite}
   Finding: ${v.finding}
   Required Action: ${v.remedy}
`).join('')}

As per Section 36(1) of the Legal Metrology Act, 2009, these violations 
are punishable with imprisonment up to one year and/or fine up to 
Rs. 25,000 for the first offense.

You are hereby directed to:
1. Show cause within 15 days why legal action should not be taken
2. Appear before the undersigned on [HEARING_DATE]

Failure to comply may result in prosecution under the Act.

Sincerely,
[INSPECTOR_NAME]
Legal Metrology Officer
    `.trim();
    
    await prisma.case.update({
      where: { id: case_.id },
      data: { legalNotice: notice }
    });
    
    return notice;
  }
  
  async notifyInspector(case_: Case) {
    const assigned = await prisma.user.findUnique({
      where: { id: case_.assignedToId! }
    });
    
    if (assigned?.email) {
      await sendEmail({
        to: assigned.email,
        subject: `New Compliance Case: ${case_.caseNumber}`,
        body: `
A new compliance case has been assigned to you.

Case: ${case_.caseNumber}
Product: ${case_.productName}
Priority: ${case_.priority}
Violations: ${case_.violations.length}

Please review and take appropriate action.
        `.trim()
      });
    }
  }
}
```

---

## 🍎 Food Ingredient Pathway Analysis

### AI Service
```python
# ml/services/compliance/pathway_analyzer.py
from typing import List, Dict, Optional
from dataclasses import dataclass
import re

@dataclass
class Ingredient:
    name: str
    category: str
    subcategory: Optional[str]
    is_allergen: bool
    is_vegetarian: bool
    fssai_required: bool
    max_limit: Optional[float]  # percentage
    current_amount: Optional[float]

@dataclass
class PathwayResult:
    ingredient: Ingredient
    compliant: bool
    violations: List[str]
    warnings: List[str]
    recommendations: List[str]

class FoodPathwayAnalyzer:
    """Analyzes food ingredient compliance with FSSAI and LMPC rules"""
    
    # FSSAI mandated ingredients and their categories
    INGREDIENT_DATABASE = {
        # Preservatives
        'E200': {'name': 'Sorbic Acid', 'category': 'preservative', 'max_limit': 0.6},
        'E210': {'name': 'Benzoic Acid', 'category': 'preservative', 'max_limit': 0.1},
        'E220': {'name': 'Sulphur Dioxide', 'category': 'preservative', 'max_limit': 0.04},
        
        # Colors
        'E102': {'name': 'Tartrazine', 'category': 'color', 'max_limit': 0.1, 'restricted': True},
        'E110': {'name': 'Sunset Yellow', 'category': 'color', 'max_limit': 0.1, 'restricted': True},
        'E129': {'name': 'Allura Red', 'category': 'color', 'max_limit': 0.1, 'restricted': True},
        
        # Sweeteners
        'E950': {'name': 'Acesulfame Potassium', 'category': 'sweetener', 'max_limit': 0.35},
        'E951': {'name': 'Aspartame', 'category': 'sweetener', 'max_limit': 0.6, 'warning': 'phenylketonurics'},
        'E955': {'name': 'Sucralose', 'category': 'sweetener', 'max_limit': 0.3},
        
        # Emulsifiers
        'E471': {'name': 'Mono- and Diglycerides', 'category': 'emulsifier', 'max_limit': None},
        'E472e': {'name': 'DATEM', 'category': 'emulsifier', 'max_limit': 0.5},
    }
    
    # Common allergens (mandatory declaration)
    ALLERGENS = {
        'gluten': ['wheat', 'barley', 'rye', 'oats', 'malt'],
        'milk': ['milk', 'casein', 'whey', 'lactose'],
        'eggs': ['egg', 'albumin'],
        'peanuts': ['peanut', 'arachis'],
        'tree_nuts': ['almond', 'cashew', 'walnut', 'hazelnut'],
        'soy': ['soy', 'soya', 'lecithin'],
        'fish': ['fish', 'anchovy', 'cod'],
        'shellfish': ['shrimp', 'crab', 'lobster'],
        'sesame': ['sesame', 'til']
    }
    
    # Vegetarian markers
    VEG_MARKERS = ['vegetarian', 'veg', 'green dot', '🌿']
    NON_VEG_MARKERS = ['non-vegetarian', 'non-veg', 'brown dot', '🟤']
    
    def analyze_ingredients(
        self, 
        ingredient_text: str,
        product_category: str,
        is_veg_declaration: Optional[bool] = None
    ) -> List[PathwayResult]:
        """Analyze ingredient list for compliance"""
        
        results = []
        ingredients = self._parse_ingredients(ingredient_text)
        
        for ingredient in ingredients:
            result = self._analyze_single(ingredient, product_category, is_veg_declaration)
            results.append(result)
        
        # Check for mandatory declarations
        results.extend(self._check_mandatory_declarations(ingredients))
        
        # Check for FSSAI license requirement
        results.extend(self._check_fssai_requirements(ingredients, product_category))
        
        return results
    
    def _parse_ingredients(self, text: str) -> List[Ingredient]:
        """Parse ingredient text into structured data"""
        ingredients = []
        
        # Clean and normalize text
        text = text.strip()
        if text.lower().startswith('ingredients:'):
            text = text[len('ingredients:'):].strip()
        
        # Split by comma, semicolon, or newline
        parts = re.split(r'[,;\n]', text)
        
        for part in parts:
            part = part.strip()
            if not part:
                continue
            
            # Extract percentage if present
            percent_match = re.search(r'\((\d+\.?\d*)%\)', part)
            percentage = float(percent_match.group(1)) if percent_match else None
            name = re.sub(r'\(\d+\.?\d*%\)', '', part).strip()
            
            # Determine category
            category = self._categorize_ingredient(name)
            is_allergen = self._check_allergen(name)
            is_veg = self._check_vegetarian(name)
            fssai_req = self._check_fssai_required(name)
            max_limit = self._get_max_limit(name)
            
            ingredients.append(Ingredient(
                name=name,
                category=category,
                subcategory=None,
                is_allergen=is_allergen,
                is_vegetarian=is_veg,
                fssai_required=fssai_req,
                max_limit=max_limit,
                current_amount=percentage
            ))
        
        return ingredients
    
    def _categorize_ingredient(self, name: str) -> str:
        """Categorize ingredient type"""
        name_lower = name.lower()
        
        # Check against database
        for code, info in self.INGREDIENT_DATABASE.items():
            if info['name'].lower() in name_lower:
                return info['category']
        
        # Simple keyword matching
        categories = {
            'flour': ['flour', 'maida', 'atta'],
            'sugar': ['sugar', 'sucrose', 'glucose', 'fructose'],
            'oil': ['oil', 'fat', 'ghee', 'butter'],
            'protein': ['protein', 'whey', 'casein', 'soy'],
            'salt': ['salt', 'sodium'],
            'spice': ['spice', 'masala', 'chilli', 'turmeric'],
        }
        
        for cat, keywords in categories.items():
            if any(kw in name_lower for kw in keywords):
                return cat
        
        return 'other'
    
    def _check_allergen(self, name: str) -> bool:
        """Check if ingredient is a known allergen"""
        name_lower = name.lower()
        for allergen, keywords in self.ALLERGENS.items():
            if any(kw in name_lower for kw in keywords):
                return True
        return False
    
    def _check_vegetarian(self, name: str) -> bool:
        """Check if ingredient is vegetarian"""
        name_lower = name.lower()
        non_veg = ['meat', 'chicken', 'beef', 'pork', 'fish', 'egg', 
                    'gelatin', 'lard', 'tallow']
        return not any(nv in name_lower for nv in non_veg)
    
    def _check_fssai_required(self, name: str) -> bool:
        """Check if ingredient requires FSSAI declaration"""
        required = ['color', 'preservative', 'sweetener', 'emulsifier', 
                    'stabilizer', 'thickener']
        category = self._categorize_ingredient(name)
        return category in required
    
    def _get_max_limit(self, name: str) -> Optional[float]:
        """Get maximum permissible limit"""
        name_lower = name.lower()
        for code, info in self.INGREDIENT_DATABASE.items():
            if info['name'].lower() in name_lower:
                return info['max_limit']
        return None
    
    def _analyze_single(
        self, 
        ingredient: Ingredient,
        product_category: str,
        veg_declaration: Optional[bool]
    ) -> PathwayResult:
        """Analyze single ingredient for compliance"""
        violations = []
        warnings = []
        recommendations = []
        
        # Check allergen declaration
        if ingredient.is_allergen:
            warnings.append(
                f"Allergen '{ingredient.name}' must be declared prominently"
            )
        
        # Check vegetarian compliance
        if veg_declaration is True and not ingredient.is_vegetarian:
            violations.append(
                f"Non-vegetarian ingredient '{ingredient.name}' found in "
                f"product declared as vegetarian"
            )
        
        # Check FSSAI limits
        if ingredient.max_limit and ingredient.current_amount:
            if ingredient.current_amount > ingredient.max_limit:
                violations.append(
                    f"'{ingredient.name}' exceeds maximum limit: "
                    f"{ingredient.current_amount}% > {ingredient.max_limit}%"
                )
        
        # Check restricted ingredients
        for code, info in self.INGREDIENT_DATABASE.items():
            if info['name'].lower() == ingredient.name.lower():
                if info.get('restricted'):
                    warnings.append(
                        f"'{ingredient.name}' is restricted and requires "
                        f"specific declaration"
                    )
                if info.get('warning'):
                    recommendations.append(
                        f"Must carry warning: 'Contains {info['warning']}'"
                    )
        
        compliant = len(violations) == 0
        
        return PathwayResult(
            ingredient=ingredient,
            compliant=compliant,
            violations=violations,
            warnings=warnings,
            recommendations=recommendations
        )
    
    def _check_mandatory_declarations(
        self, ingredients: List[Ingredient]
    ) -> List[PathwayResult]:
        """Check for mandatory declarations"""
        results = []
        
        # Check if all allergens are declared
        found_allergens = {i.name for i in ingredients if i.is_allergen}
        
        # Check FSSAI license number requirement
        results.append(PathwayResult(
            ingredient=Ingredient(
                name='FSSAI License',
                category='declaration',
                subcategory=None,
                is_allergen=False,
                is_vegetarian=True,
                fssai_required=True,
                max_limit=None,
                current_amount=None
            ),
            compliant=True,  # Will be checked separately
            violations=[],
            warnings=['FSSAI license number must be present on label'],
            recommendations=[]
        ))
        
        return results
    
    def _check_fssai_requirements(
        self,
        ingredients: List[Ingredient],
        product_category: str
    ) -> List[PathwayResult]:
        """Check FSSAI-specific requirements"""
        results = []
        
        # Energy and nutrition declaration for certain categories
        nutrition_required = ['infant', 'health supplement', 'proprietary']
        
        if any(cat in product_category.lower() for cat in nutrition_required):
            results.append(PathwayResult(
                ingredient=Ingredient(
                    name='Nutrition Declaration',
                    category='declaration',
                    subcategory=None,
                    is_allergen=False,
                    is_vegetarian=True,
                    fssai_required=True,
                    max_limit=None,
                    current_amount=None
                ),
                compliant=True,  # Will be checked separately
                violations=[],
                warnings=['Nutrition information mandatory for this category'],
                recommendations=['Include energy, protein, carbs, fat per serving']
            ))
        
        return results
```

---

## 📊 Compliance Analytics Dashboard

### Dashboard Component
```tsx
// apps/web/app/(dashboard)/page.tsx
'use client';
import { motion } from 'framer-motion';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText,
  TrendingUp,
  Camera
} from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-void p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-nebula to-quantum bg-clip-text text-transparent">
          Compliance Dashboard
        </h1>
        <p className="text-gray-400 mt-2">Legal Metrology Monitoring System</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Active Cases"
          value="23"
          icon={<FileText className="w-6 h-6" />}
          trend="+12%"
          color="nebula"
        />
        <StatCard
          title="Violations Found"
          value="47"
          icon={<AlertTriangle className="w-6 h-6" />}
          trend="+8%"
          color="violation"
        />
        <StatCard
          title="Compliant Products"
          value="156"
          icon={<CheckCircle className="w-6 h-6" />}
          trend="+23%"
          color="compliant"
        />
        <StatCard
          title="Pending Review"
          value="12"
          icon={<Clock className="w-6 h-6" />}
          trend="-5%"
          color="caution"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scan Button */}
        <motion.a
          href="/scan"
          className="block p-8 rounded-3xl cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(6,182,212,0.2))',
            boxShadow: '0 0 50px rgba(124,58,237,0.2)'
          }}
          whileHover={{ scale: 1.02 }}
        >
          <Camera className="w-12 h-12 text-nebula mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Quick Scan</h3>
          <p className="text-gray-400">
            Scan a product label using your camera
          </p>
        </motion.a>

        {/* Recent Violations */}
        <motion.div
          className="p-8 rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, rgba(239,68,68,0.1), rgba(245,158,11,0.1))'
          }}
        >
          <h3 className="text-xl font-semibold text-white mb-4">
            Recent Violations
          </h3>
          <div className="space-y-3">
            {[
              { product: 'Sunfeast Biscuits', rule: 'R6_1_C', severity: 'major' },
              { product: 'Nestle Maggi', rule: 'R18_MRP_FORM', severity: 'minor' },
              { product: 'Amul Butter', rule: 'R6_1_CONSUMER_CARE', severity: 'major' }
            ].map((v, i) => (
              <motion.div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <span className="text-white">{v.product}</span>
                <span className={`text-sm px-2 py-1 rounded ${
                  v.severity === 'major' ? 'bg-caution/20 text-caution' : 'bg-quantum/20 text-quantum'
                }`}>
                  {v.rule}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, color }) {
  return (
    <motion.div
      className="p-6 rounded-2xl"
      style={{
        background: `linear-gradient(135deg, rgba(${
          color === 'nebula' ? '124,58,237' :
          color === 'violation' ? '239,68,68' :
          color === 'compliant' ? '16,185,129' :
          '245,158,11'
        },0.2), transparent)`
      }}
      whileHover={{ scale: 1.05 }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className={`text-${color}`}>{icon}</span>
        <span className="text-sm text-gray-400">{trend}</span>
      </div>
      <div className="text-3xl font-bold text-white">{value}</div>
      <div className="text-gray-400 text-sm mt-1">{title}</div>
    </motion.div>
  );
}
```

---

## 🚀 Implementation Roadmap

### Phase 1: Foundation (Week 1-2)
- [ ] Set up Next.js project with TypeScript
- [ ] Configure Tailwind + Framer Motion
- [ ] Implement Google OAuth
- [ ] Create database schema
- [ ] Basic UI components (surrealist theme)

### Phase 2: Camera & OCR (Week 3-4)
- [ ] WebRTC camera integration
- [ ] Tesseract.js client-side OCR
- [ ] Google Cloud Vision API integration
- [ ] Image preprocessing pipeline

### Phase 3: Compliance Engine (Week 5-6)
- [ ] Integrate existing PRAMAAN engine
- [ ] Food pathway analyzer
- [ ] FSSAI validation rules
- [ ] Real-time compliance checking

### Phase 4: Case Management (Week 7-8)
- [ ] Case creation workflow
- [ ] Legal notice generation
- [ ] Evidence management
- [ ] Inspector assignment

### Phase 5: Analytics & Polish (Week 9-10)
- [ ] Dashboard analytics
- [ ] Export reports (PDF)
- [ ] Performance optimization
- [ ] Security audit

---

## 🎯 Unique Features

1. **Geometric Legibility Measurement** - Measures actual text height in mm (existing PRAMAAN feature)
2. **Three-State Logic** - Never guesses; reports indeterminate when evidence is insufficient
3. **Evidence-Grade Hashing** - SHA-256 digest for court-admissible records
4. **Real-time Camera Scanning** - Instant compliance check from phone/laptop camera
5. **Food Pathway Analysis** - Deep analysis of ingredient compliance and allergen detection
6. **Automated Case Filing** - Generates legal notices and manages hearing schedules
7. **Surrealist UI** - Immersive, artistic interface that makes compliance engaging

---

## 📚 Legal References

- Legal Metrology Act, 2009
- Legal Metrology (Packaged Commodities) Rules, 2011
- FSSAI (Food Safety and Standards) Act, 2006
- FSSAI Labeling Regulations, 2020
- Section 36(1) - Offenses and penalties
- Section 48 - Compoundable offenses
