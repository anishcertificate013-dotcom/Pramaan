"""
OCR Service for text extraction from product labels.
Supports multiple backends: Google Cloud Vision, Azure, Tesseract
"""
from typing import List, Optional
from dataclasses import dataclass
from io import BytesIO
import os

@dataclass
class OCRWord:
    text: str
    confidence: float
    bbox: dict

@dataclass
class OCRResult:
    text: str
    confidence: float
    words: List[OCRWord]

class OCRService:
    """Multi-backend OCR service"""
    
    def __init__(self):
        self.backend = os.getenv("OCR_BACKEND", "tesseract")
    
    async def extract_text(self, image_bytes: BytesIO) -> OCRResult:
        """Extract text from image"""
        if self.backend == "google":
            return await self._extract_google(image_bytes)
        elif self.backend == "azure":
            return await self._extract_azure(image_bytes)
        else:
            return await self._extract_tesseract(image_bytes)
    
    async def _extract_tesseract(self, image_bytes: BytesIO) -> OCRResult:
        """Tesseract OCR extraction"""
        try:
            import pytesseract
            from PIL import Image
            
            image = Image.open(image_bytes)
            data = pytesseract.image_to_data(image, output_type=pytesseract.Output.DICT)
            
            words = []
            full_text = []
            
            for i, text in enumerate(data['text']):
                if text.strip():
                    confidence = float(data['conf'][i]) / 100
                    words.append(OCRWord(
                        text=text,
                        confidence=confidence,
                        bbox={
                            'x': data['left'][i],
                            'y': data['top'][i],
                            'width': data['width'][i],
                            'height': data['height'][i]
                        }
                    ))
                    full_text.append(text)
            
            avg_confidence = sum(w.confidence for w in words) / len(words) if words else 0
            
            return OCRResult(
                text=' '.join(full_text),
                confidence=avg_confidence,
                words=words
            )
        except ImportError:
            return OCRResult(
                text="Tesseract not installed. Install with: pip install pytesseract",
                confidence=0,
                words=[]
            )
    
    async def _extract_google(self, image_bytes: BytesIO) -> OCRResult:
        """Google Cloud Vision OCR extraction"""
        try:
            from google.cloud import vision
            
            client = vision.ImageAnnotatorClient()
            content = image_bytes.read()
            
            image = vision.Image(content=content)
            response = client.text_detection(image=image)
            texts = response.text_annotations
            
            if not texts:
                return OCRResult(text="", confidence=0, words=[])
            
            full_text = texts[0].description
            
            words = []
            for text in texts[1:]:
                vertices = text.bounding_poly.vertices
                words.append(OCRWord(
                    text=text.description,
                    confidence=0.95,
                    bbox={
                        'x': vertices[0].x,
                        'y': vertices[0].y,
                        'width': vertices[2].x - vertices[0].x,
                        'height': vertices[2].y - vertices[0].y
                    }
                ))
            
            return OCRResult(
                text=full_text,
                confidence=0.95,
                words=words
            )
        except Exception as e:
            return await self._extract_tesseract(image_bytes)
    
    async def _extract_azure(self, image_bytes: BytesIO) -> OCRResult:
        """Azure Computer Vision OCR extraction"""
        try:
            from azure.cognitiveservices.vision.computervision import ComputerVisionClient
            from msrest.authentication import CognitiveServicesCredentials
            
            key = os.getenv("AZURE_VISION_KEY")
            endpoint = os.getenv("AZURE_VISION_ENDPOINT")
            
            if not key or not endpoint:
                return await self._extract_tesseract(image_bytes)
            
            client = ComputerVisionClient(endpoint, CognitiveServicesCredentials(key))
            
            content = image_bytes.read()
            result = client.read_in_stream(BytesIO(content), raw=True)
            
            operation_id = result.headers["Operation-Location"].split("/")[-1]
            
            import time
            while True:
                result = client.get_read_result(operation_id)
                if result.status.lower() not in ['notstarted', 'running']:
                    break
                time.sleep(1)
            
            if result.status.lower() == 'succeeded':
                full_text = []
                words = []
                
                for page in result.analyze_result.read_results:
                    for line in page.lines:
                        full_text.append(line.text)
                        for word in line.words:
                            words.append(OCRWord(
                                text=word.text,
                                confidence=word.confidence,
                                bbox={
                                    'x': word.bounding_box[0],
                                    'y': word.bounding_box[1],
                                    'width': word.bounding_box[4] - word.bounding_box[0],
                                    'height': word.bounding_box[5] - word.bounding_box[1]
                                }
                            ))
                
                return OCRResult(
                    text=' '.join(full_text),
                    confidence=0.92,
                    words=words
                )
            
            return await self._extract_tesseract(image_bytes)
        except Exception:
            return await self._extract_tesseract(image_bytes)
