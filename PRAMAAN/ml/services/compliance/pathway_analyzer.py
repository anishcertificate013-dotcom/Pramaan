"""
Food Ingredient Pathway Analyzer
Analyzes ingredient lists for compliance with FSSAI and LMPC rules
"""
from typing import List, Optional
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
    max_limit: Optional[float]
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
        'E200': {'name': 'Sorbic Acid', 'category': 'preservative', 'max_limit': 0.6},
        'E210': {'name': 'Benzoic Acid', 'category': 'preservative', 'max_limit': 0.1},
        'E220': {'name': 'Sulphur Dioxide', 'category': 'preservative', 'max_limit': 0.04},
        'E102': {'name': 'Tartrazine', 'category': 'color', 'max_limit': 0.1, 'restricted': True},
        'E110': {'name': 'Sunset Yellow', 'category': 'color', 'max_limit': 0.1, 'restricted': True},
        'E129': {'name': 'Allura Red', 'category': 'color', 'max_limit': 0.1, 'restricted': True},
        'E950': {'name': 'Acesulfame Potassium', 'category': 'sweetener', 'max_limit': 0.35},
        'E951': {'name': 'Aspartame', 'category': 'sweetener', 'max_limit': 0.6, 'warning': 'phenylketonurics'},
        'E955': {'name': 'Sucralose', 'category': 'sweetener', 'max_limit': 0.3},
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
            compliant=True,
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
                compliant=True,
                violations=[],
                warnings=['Nutrition information mandatory for this category'],
                recommendations=['Include energy, protein, carbs, fat per serving']
            ))
        
        return results
