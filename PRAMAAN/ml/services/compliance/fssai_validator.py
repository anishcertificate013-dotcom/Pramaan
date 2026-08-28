"""
FSSAI License Number Validator
Validates FSSAI registration and license numbers
"""
from typing import Optional
from dataclasses import dataclass
import re

@dataclass
class FSSAIResult:
    valid: bool
    license_number: str
    category: str
    state: Optional[str]
    expiry: Optional[str]
    error: Optional[str]

class FSSAIValidator:
    """Validates FSSAI license and registration numbers"""
    
    # FSSAI number formats
    # Registration: 14 digits (state code 2 + license number 12)
    # License: 14 digits (state code 2 + license number 12)
    
    STATE_CODES = {
        '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
        '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
        '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
        '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
        '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
        '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
        '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
        '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
        '25': 'Daman & Diu', '26': 'Dadra & Nagar Haveli',
        '27': 'Maharashtra', '28': 'Andhra Pradesh (Old)',
        '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep',
        '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry',
        '35': 'Andaman & Nicobar', '36': 'Telangana',
        '37': 'Andhra Pradesh', '38': 'Ladakh', '99': 'Other'
    }
    
    def validate(self, license_number: str) -> FSSAIResult:
        """Validate FSSAI license number"""
        
        # Clean the input
        cleaned = re.sub(r'[\s\-]', '', license_number.strip())
        
        # Check format
        if not re.match(r'^\d{14}$', cleaned):
            return FSSAIResult(
                valid=False,
                license_number=license_number,
                category='Unknown',
                state=None,
                expiry=None,
                error='Invalid format. FSSAI number must be 14 digits.'
            )
        
        # Extract state code
        state_code = cleaned[:2]
        state = self.STATE_CODES.get(state_code)
        
        if not state:
            return FSSAIResult(
                valid=False,
                license_number=license_number,
                category='Unknown',
                state=None,
                expiry=None,
                error=f'Invalid state code: {state_code}'
            )
        
        # Determine category based on license number pattern
        # Central license: starts with specific patterns
        # State license: varies by state
        category = self._determine_category(cleaned)
        
        return FSSAIResult(
            valid=True,
            license_number=license_number,
            category=category,
            state=state,
            expiry=None,  # Would need database lookup
            error=None
        )
    
    def _determine_category(self, number: str) -> str:
        """Determine license category from number"""
        # Simplified categorization
        # In production, this would query the FSSAI database
        
        if number.startswith('100'):
            return 'Central License'
        elif number.startswith(('1', '2', '3', '4', '5')):
            return 'State License'
        else:
            return 'Registration'
