'use client';

import React, { useState } from 'react';
import PhoneInput from './PhoneInput';
import { validateStep, showErrorToast } from '@/lib/formValidation';

interface FormStepProps {
  fields: string[];
  answers: Record<string, string>;
  onNext: (data: Record<string, string>) => void;
}

const FormStep: React.FC<FormStepProps> = ({ fields, answers, onNext }) => {
  const [formData, setFormData] = useState<Record<string, string>>(
    fields.reduce((acc, field) => {
      acc[field] = answers[field] || '';
      return acc;
    }, {} as Record<string, string>)
  );

  // Detect user's country for default phone input
  const [defaultCountry, setDefaultCountry] = useState('us');
  
  React.useEffect(() => {
    // Try to detect user's country from browser locale
    const userLocale = navigator.language || navigator.languages?.[0];
    if (userLocale) {
      const countryCode = userLocale.split('-')[1]?.toLowerCase();
      if (countryCode) {
        setDefaultCountry(countryCode);
      }
    }
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePhoneChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      'Phone Number': value
    }));
  };

  const handleNext = () => {
    // Validate all fields in this step
    const validation = validateStep(formData);
    
    if (!validation.isValid) {
      // Show error toast notification
      showErrorToast(validation.errorMessage || 'Please fill in all required fields');
      return; // Don't proceed to next step
    }

    // If validation passes, proceed to next step
    onNext(formData);
  };

  return (
    <div>
      {fields.map((field) => {
        if (field === 'Phone Number') {
          return (
            <PhoneInput
              key={field}
              value={formData[field]}
              onChange={handlePhoneChange}
              placeholder="Enter phone number"
              defaultCountry={defaultCountry}
            />
          );
        }
        
        return (
          <input
            key={field}
            type={field === 'Company Email' ? 'email' : 'text'}
            placeholder={field}
            value={formData[field]}
            onChange={(e) => handleInputChange(field, e.target.value)}
          />
        );
      })}
      <div className="btn-row">
        <button className="next-btn" onClick={handleNext}>
          Next
        </button>
      </div>
    </div>
  );
};

export default FormStep;
