'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import FormStep from './FormStep';
import QuestionStep from './QuestionStep';
import RoleQuestionStep from './RoleQuestionStep';
import InlineWidget from './InlineWidget';

interface Step {
  type: 'form' | 'question' | 'role-question' | 'calendly';
  fields?: string[];
  question?: string;
  options?: string[];
}

const MultistepForm: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const steps: Step[] = [
    {
      type: "form",
      fields: ["Your Name", "Company Email", "Phone Number"],
    },
    {
      type: "question",
      question: "1. How big your company?",
      options: [
        "Just me / Freelancer",
        "Small (1–10 employees)",
        "Medium (11–99 employees)",
        "Large (100+ employees)",
        "Other",
      ],
    },
    {
      type: "role-question",
      question: "2. What is your role?",
      options: [
        "Founder / Owner",
        "CEO / CTO / COO",
        "Operations / Management",
        "Customer Support / BPO Manager",
        "Business Development",
        "Tech Guru",
        "Other",
      ],
    },
    {
      type: "question",
      question: "3. Are you currently using any automation or AI platforms?",
      options: ["Yes", "No"],
    },
    {
      type: "question",
      question: "4. Which Tools you are currently using? (CRM / Cloud / AI)",
      options: [
        "Salesforce / HubSpot / Zoho",
        "AWS / Google Cloud / Azure",
        "Any Internal Operation Tools / Specify Please",
        "All of Above",
      ],
    },
    {
      type: "question",
      question: "5. What use cases are you most interested in?",
      options: [
        "Inbound Sales Calls",
        "Out Bound Sales Calls",
        "Car Inspection",
        "Customer Service Automation",
        "Appointment Scheduling",
        "Booking & Reservations (Restaurants, Airlines, Hotels, Real Estate )",
        "E-Receptionist / Virtual Phone Operator",
        "Truck Dispatching & Logistics",
        "All of Above",
        "Other",
      ],
    },
    {
      type: "question",
      question: "6. Why are you interested in Telecho?",
      options: [
        "Reduce operational costs",
        "Scale your Business Operations",
        "Automate Operational workflows",
        "Ensure 24/7 Up-time",
        "Improve efficiency & Reliability",
        "Improve User Experience",
        "All of Above",
        "Other",
      ],
    },
    {
      type: "question",
      question: "7. How did you first hear about Telecho?",
      options: [
        "Search engine",
        "Social media (LinkedIn, YouTube, etc.)",
        "Referral / Word of mouth",
        "Online event / Webinar",
        "Blog or publication",
        "Other",
      ],
    },
    {
      type: "question",
      question: "8. Which Industries You belong to",
      options: ["Car Inspection", "BPO Services Providers"],
    },
    { type: "calendly" },
  ];

  const handleNext = (stepData: Record<string, string>) => {
    setAnswers(prev => ({ ...prev, ...stepData }));
    setCurrentStep(prev => {
      const nextStep = prev + 1;
      return nextStep < steps.length ? nextStep : prev;
    });
  };

  const handleBack = () => {
    setCurrentStep(prev => {
      const prevStep = prev - 1;
      return prevStep >= 0 ? prevStep : prev;
    });
  };

  const handleQuestionAnswer = (question: string, answer: string, otherValue?: string) => {
    const newAnswers = { ...answers, [question]: answer };
    if (otherValue) {
      newAnswers[`${question}-other`] = otherValue;
    }
    setAnswers(newAnswers);
    
    // Auto-advance for all options (including "Other" when Done is clicked)
    setTimeout(() => {
      setCurrentStep(prev => {
        const nextStep = prev + 1;
        return nextStep < steps.length ? nextStep : prev;
      });
    }, 500);
  };

  const renderCurrentStep = () => {
    // Check if currentStep is within bounds
    if (currentStep < 0 || currentStep >= steps.length) {
      return (
        <div>
          <h2>Form Complete!</h2>
          <p>Thank you for your submission.</p>
          <div className="btn-row">
            <button className="back-btn" onClick={handleBack}>
              Back
            </button>
          </div>
        </div>
      );
    }

    const step = steps[currentStep];
    
    if (!step) {
      return (
        <div>
          <h2>Error</h2>
          <p>Step not found.</p>
          <div className="btn-row">
            <button className="back-btn" onClick={handleBack}>
              Back
            </button>
          </div>
        </div>
      );
    }
    
    switch (step.type) {
      case 'form':
        return (
          <FormStep
            fields={step.fields!}
            answers={answers}
            onNext={handleNext}
          />
        );
      case 'question':
        return (
          <QuestionStep
            question={step.question!}
            options={step.options!}
            answers={answers}
            onAnswer={handleQuestionAnswer}
            onBack={handleBack}
          />
        );
      case 'role-question':
        return (
          <RoleQuestionStep
            question={step.question!}
            options={step.options!}
            answers={answers}
            onAnswer={handleQuestionAnswer}
            onBack={handleBack}
          />
        );
      case 'calendly':
        return (
          <div className="calendly-step">
            <InlineWidget 
              url="https://calendly.com/hayyatgohar888/new-meeting" 
              formData={answers}
            />
            <div className="btn-row">
              <button className="back-btn" onClick={handleBack}>
                Back
              </button>
            </div>
          </div>
        );
      default:
        return (
          <div>
            <h2>Unknown Step Type</h2>
            <p>Step type: {step.type}</p>
            <div className="btn-row">
              <button className="back-btn" onClick={handleBack}>
                Back
              </button>
            </div>
          </div>
        );
    }
  };

  const getTitleContent = () => {
    if (currentStep === steps.length - 1 && steps[currentStep]?.type === 'calendly') {
      return {
        heading: "Schedule a call",
        subHeading: "Pick a time that works best for you we'll take care of the rest."
      };
    }
    return {
      heading: "Tell us about yourself",
      subHeading: "Start by entering your details to move things forward."
    };
  };

  const titleContent = getTitleContent();

  return (
    <div className="form-wrapper">
      <div className="logo">
        <Image
          src="https://rtcleague.com/wp-content/uploads/2024/12/Asset-3-1.svg"
          alt="RTC League Logo"
          width={279}
          height={100}
          priority
        />
      </div>
      <div className="title-content">
        <p className="heading">{titleContent.heading}</p>
        <p className="sub-heading">
          {titleContent.subHeading}
        </p>
      </div>
      <div className="form-container">
        {renderCurrentStep()}
      </div>
    </div>
  );
};

export default MultistepForm;
