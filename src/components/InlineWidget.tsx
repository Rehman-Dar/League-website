'use client';

import React, { useEffect } from 'react';
import { InlineWidget, useCalendlyEventListener } from 'react-calendly';
import { formDataStorage } from '@/lib/formDataStorage';

interface InlineWidgetComponentProps {
  url: string;
  formData?: Record<string, string>;
}

const InlineWidgetComponent: React.FC<InlineWidgetComponentProps> = ({ 
  url, 
  formData = {} 
}) => {
  // Generate a single unique ID for this component instance
  const [componentUniqueId, setComponentUniqueId] = React.useState<string>('');
  
  // Store form data when component mounts
  useEffect(() => {
    if (Object.keys(formData).length > 0) {
      formDataStorage.storeFormData(formData);
      // Generate and store the unique ID for this component instance
      const dataSummary = formDataStorage.createDataSummary(formData);
      setComponentUniqueId(dataSummary.uniqueId);
      console.log('Component unique ID generated:', dataSummary.uniqueId);
    }
  }, [formData]);

  useCalendlyEventListener({
    onProfilePageViewed: () => console.log('Profile page viewed'),
    onEventTypeViewed: () => console.log('Event type viewed'),
    onDateAndTimeSelected: () => console.log('Date and time selected'),
    onEventScheduled: async (e) => {
      console.log('Event scheduled:', e.data.payload);
      
      // Get stored form data and send to backend
      const storedData = formDataStorage.getFormData();
      if (storedData) {
        console.log('Stored form data:', storedData.formData);
        
        // Use the same unique ID that was generated when component mounted
        const uniqueId = componentUniqueId || formDataStorage.createDataSummary(storedData.formData).uniqueId;
        console.log('Using unique ID for booking:', uniqueId);
        
        // Send form data to your backend
        try {
          const response = await fetch('/api/calendly-booking', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              calendly: e.data.payload,
              formData: storedData.formData,
              metadata: {
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                referrer: document.referrer,
                uniqueId: uniqueId
              }
            })
          });

          if (response.ok) {
            console.log('Form data successfully sent to backend');
          } else {
            console.error('Failed to send form data to backend');
          }
        } catch (error) {
          console.error('Error sending form data to backend:', error);
        }
      }
      
      // Clear stored data after successful booking
      formDataStorage.clearFormData();
      // Meeting successfully scheduled
      // alert('Meeting scheduled successfully!');
    },
    onPageHeightResize: (e) => console.log('Page height resized:', e.data.payload.height),
  });

  // Create UTM parameters from form data using the consistent unique ID
  const dataSummary = formDataStorage.createDataSummary(formData);
  
  // Override the utmSource to use the component's unique ID if available
  const utmSource = componentUniqueId ? `RTC|ID:${componentUniqueId}` : dataSummary.utmSource;
  console.log('UTM Source being used:', utmSource);

  return (
    <div className="full-calendar-container">
      <InlineWidget
        url={url}
        styles={{
          height: '100vh',
          minWidth: '320px',
          width: '100%'
        }}
        pageSettings={{
          backgroundColor: '000000',
          hideEventTypeDetails: false,
          hideLandingPageDetails: false,
          primaryColor: '#1ED8FB',
          textColor: '#B9B9B9'
        }}
        
        prefill={{
          email: formData['Company Email'] || '',
          firstName: formData['Your Name']?.split(' ')[0] || '',
          lastName: formData['Your Name']?.split(' ').slice(1).join(' ') || '',
          name: formData['Your Name'] || '',
          guests: [],
          date: new Date(Date.now() + 86400000)
        }}
        utm={{
          utmCampaign: 'RTC League Form',
          utmContent: dataSummary.utmContent,
          utmMedium: 'Web',
          utmSource: utmSource,
          utmTerm: dataSummary.utmTerm
        }}
        
      />
    </div>
  );
};

export default InlineWidgetComponent;
