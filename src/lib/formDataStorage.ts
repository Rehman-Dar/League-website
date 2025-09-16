// Utility to store and retrieve form data for Calendly bookings
export class FormDataStorage {
  private storageKey = 'calendly_form_data';

  // Store form data with a unique session ID
  storeFormData(formData: Record<string, string>): string {
    const sessionId = this.generateSessionId();
    const dataToStore = {
      sessionId,
      formData,
      timestamp: new Date().toISOString()
    };
    
    // Store in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(dataToStore));
      // Also store in sessionStorage as backup
      sessionStorage.setItem(this.storageKey, JSON.stringify(dataToStore));
    }
    
    return sessionId;
  }

  // Retrieve stored form data
  getFormData(): { sessionId: string; formData: Record<string, string>; timestamp: string } | null {
    if (typeof window === 'undefined') return null;
    
    try {
      // Try localStorage first
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
      
      // Fallback to sessionStorage
      const sessionStored = sessionStorage.getItem(this.storageKey);
      if (sessionStored) {
        return JSON.parse(sessionStored);
      }
      
      return null;
    } catch (error) {
      console.error('Error retrieving form data:', error);
      return null;
    }
  }

  // Clear stored data after successful booking
  clearFormData(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);
      sessionStorage.removeItem(this.storageKey);
    }
  }

  // Generate unique session ID
  private generateSessionId(): string {
    return 'form_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Generate a short unique ID for UTM parameters
  private generateUniqueId(): string {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
  }

  // Create a data summary for UTM parameters
  createDataSummary(formData: Record<string, string>) {
    const summary = {
      phone: formData['Phone Number'] || '',
      company: formData['1. How big your company?'] || '',
      role: formData['2. What is your role?'] || '',
      aiPlatforms: formData['3. Are you currently using any automation or AI platforms?'] || '',
      tools: formData['4. Which Tools you are currently using? (CRM / Cloud / AI)'] || '',
      useCases: formData['5. What use cases are you most interested in?'] || '',
      interest: formData['6. Why are you interested in Telecho?'] || '',
      discovery: formData['7. How did you first hear about Telecho?'] || '',
      industry: formData['8. Which Industries You belong to'] || ''
    };

    // Generate a unique ID for this form submission
    const uniqueId = this.generateUniqueId();

    // Create compact strings for UTM parameters (keeping under 100 chars)
    const utmContent = `P:${summary.phone.substring(0, 10)}|C:${summary.company.substring(0, 15)}|R:${summary.role.substring(0, 10)}`;
    const utmTerm = `AI:${summary.aiPlatforms}|T:${summary.tools.substring(0, 15)}|U:${summary.useCases.substring(0, 15)}`;
    const utmSource = `RTC|ID:${uniqueId}`; // Short unique ID instead of long URL
    
    return {
      summary,
      utmContent,
      utmTerm,
      utmSource,
      uniqueId
    };
  }

  // Generate dashboard URL with form data parameters
  private generateDashboardUrl(formData: Record<string, string>): string {
    const baseUrl = typeof window !== 'undefined' 
      ? `${window.location.origin}/dashboard` 
      : process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000/dashboard';
    
    // Create a compact encoded version of the form data using encodeURIComponent
    const jsonString = JSON.stringify(formData);
    const encodedData = encodeURIComponent(jsonString);
    
    return `${baseUrl}?formData=${encodedData}`;
  }

  // Decode dashboard URL parameters
  static decodeDashboardUrl(searchParams: URLSearchParams): Record<string, string> | null {
    try {
      const formDataParam = searchParams.get('formData');
      if (formDataParam) {
        const decodedString = decodeURIComponent(formDataParam);
        return JSON.parse(decodedString);
      }
      return null;
    } catch (error) {
      console.error('Error decoding dashboard URL:', error);
      return null;
    }
  }
}

export const formDataStorage = new FormDataStorage();
