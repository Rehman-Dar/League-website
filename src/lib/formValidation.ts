// Form validation utility for multi-step form
import Swal from 'sweetalert2';

export interface ValidationResult {
  isValid: boolean;
  errorMessage?: string;
}

// Utility function to show error toast
export const showErrorToast = (message: string) => {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'error',
    title: message,
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
    background: '#121212',
    color: '#FFFFFF',
    customClass: {
      popup: 'swal2-toast-minimal',
      title: 'swal2-title-minimal',
      icon: 'swal2-icon-error',
      timerProgressBar: 'swal2-timer-progress-minimal'
    }
  });
};

// Utility function to show success toast
export const showSuccessToast = (message: string) => {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: message,
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true,
    background: '#121212',
    color: '#FFFFFF',
    customClass: {
      popup: 'swal2-toast-minimal',
      title: 'swal2-title-minimal',
      icon: 'swal2-icon-success',
      timerProgressBar: 'swal2-timer-progress-success'
    }
  });
};

// Validation rules for each field
export const validateField = (fieldName: string, value: string): ValidationResult => {
  const trimmedValue = value.trim();

  switch (fieldName) {
    case 'Your Name':
      if (!trimmedValue) {
        return { isValid: false, errorMessage: 'Name is required' };
      }
      if (trimmedValue.length < 2) {
        return { isValid: false, errorMessage: 'Name must be at least 2 characters' };
      }
      return { isValid: true };

    case 'Company Email':
      if (!trimmedValue) {
        return { isValid: false, errorMessage: 'Email is required' };
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedValue)) {
        return { isValid: false, errorMessage: 'Please enter a valid email address' };
      }
      return { isValid: true };

    case 'Phone Number':
      if (!trimmedValue) {
        return { isValid: false, errorMessage: 'Phone number is required' };
      }
      // For react-phone-input-2, the value includes country code
      // Check if it's a valid phone number (should start with country code)
      if (trimmedValue.length < 10) {
        return { isValid: false, errorMessage: 'Please enter a valid phone number with country code' };
      }
      // Basic validation for phone number format
      const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
      if (!phoneRegex.test(trimmedValue)) {
        return { isValid: false, errorMessage: 'Please enter a valid phone number' };
      }
      return { isValid: true };

    default:
      // For question fields and other inputs
      if (!trimmedValue) {
        return { isValid: false, errorMessage: `${fieldName} is required` };
      }
      // For "Other" text inputs, check minimum length
      if (fieldName.includes('other') || fieldName.includes('Other')) {
        if (trimmedValue.length < 3) {
          return { isValid: false, errorMessage: 'Please provide at least 3 characters for your response' };
        }
      }
      return { isValid: true };
  }
};

// Validate all fields in a step
export const validateStep = (fields: Record<string, string>): ValidationResult => {
  for (const [fieldName, value] of Object.entries(fields)) {
    const result = validateField(fieldName, value);
    if (!result.isValid) {
      return result;
    }
  }
  return { isValid: true };
};

// Get the first invalid field for a step
export const getFirstInvalidField = (fields: Record<string, string>): string | null => {
  for (const [fieldName, value] of Object.entries(fields)) {
    const result = validateField(fieldName, value);
    if (!result.isValid) {
      return fieldName;
    }
  }
  return null;
};
