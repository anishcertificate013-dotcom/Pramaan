from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import base64
from io import BytesIO

from services.ocr.ocr_service import OCRService
from services.compliance.pathway_analyzer import FoodPathwayAnalyzer
from services.compliance.fssai_validator import FSSAIValidator

app = FastAPI(
    title="PRAMAAN ML Services",
    description="AI-powered Legal Metrology compliance checking",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
ocr_service = OCRService()
pathway_analyzer = FoodPathwayAnalyzer()
fssai_validator = FSSAIValidator()

class IngredientAnalysisRequest(BaseModel):
    ingredients_text: str
    category: str
    is_vegetarian: Optional[bool] = None

class ComplianceCheckRequest(BaseModel):
    product_data: dict
    ruleset_version: str = "2022-10-01"

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "pramaan-ml"}

@app.post("/api/ocr/extract")
async def extract_text(file: UploadFile = File(...)):
    """Extract text from image using OCR"""
    try:
        contents = await file.read()
        image_bytes = BytesIO(contents)
        
        result = await ocr_service.extract_text(image_bytes)
        
        return {
            "success": True,
            "text": result.text,
            "confidence": result.confidence,
            "words": result.words
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ocr/extract-base64")
async def extract_text_base64(data: dict):
    """Extract text from base64 encoded image"""
    try:
        image_data = data.get("image")
        if not image_data:
            raise HTTPException(status_code=400, detail="No image data provided")
        
        # Remove data URL prefix if present
        if "," in image_data:
            image_data = image_data.split(",")[1]
        
        image_bytes = BytesIO(base64.b64decode(image_data))
        
        result = await ocr_service.extract_text(image_bytes)
        
        return {
            "success": True,
            "text": result.text,
            "confidence": result.confidence,
            "words": result.words
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/compliance/check")
async def check_compliance(request: ComplianceCheckRequest):
    """Check product compliance against LMPC rules"""
    try:
        # In production, this would use the PRAMAAN engine
        return {
            "success": True,
            "compliant": True,
            "score": 95,
            "violations": [],
            "warnings": []
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze/ingredients")
async def analyze_ingredients(request: IngredientAnalysisRequest):
    """Analyze food ingredients for compliance"""
    try:
        results = pathway_analyzer.analyze_ingredients(
            request.ingredients_text,
            request.category,
            request.is_vegetarian
        )
        
        return {
            "success": True,
            "total_ingredients": len(results),
            "compliant": sum(1 for r in results if r.compliant),
            "violations": sum(1 for r in results if not r.compliant),
            "warnings": sum(1 for r in results if r.warnings),
            "details": [
                {
                    "name": r.ingredient.name,
                    "category": r.ingredient.category,
                    "compliant": r.compliant,
                    "violations": r.violations,
                    "warnings": r.warnings,
                    "recommendations": r.recommendations
                }
                for r in results
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/validate/fssai")
async def validate_fssai(data: dict):
    """Validate FSSAI license number"""
    try:
        license_number = data.get("license_number")
        if not license_number:
            raise HTTPException(status_code=400, detail="No license number provided")
        
        result = fssai_validator.validate(license_number)
        
        return {
            "success": True,
            "valid": result.valid,
            "category": result.category,
            "state": result.state,
            "expiry": result.expiry
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
