'use client';

import React, { useState } from 'react';
import { validateField, showErrorToast } from '@/lib/formValidation';

interface RoleQuestionStepProps {
  question: string;
  options: string[];
  answers: Record<string, string>;
  onAnswer: (question: string, answer: string, otherValue?: string) => void;
  onBack: () => void;
}

const RoleQuestionStep: React.FC<RoleQuestionStepProps> = ({ 
  question, 
  options, 
  answers, 
  onAnswer, 
  onBack 
}) => {
  const [selectedOption, setSelectedOption] = useState(answers[question] || '');
  const [otherValue, setOtherValue] = useState(answers[`${question}-other`] || '');
  const [showOtherInput, setShowOtherInput] = useState(selectedOption.toLowerCase().includes('other'));

  const showValidationError = (message: string) => {
    showErrorToast(message);
  };

  const handleOptionClick = (option: string) => {
    setSelectedOption(option);
    
    if (option.toLowerCase().includes('other')) {
      setShowOtherInput(true);
      // Don't auto-submit for "Other" option, wait for Done button
    } else {
      setShowOtherInput(false);
      setOtherValue(''); // Clear other value when selecting non-other option
      // Validate the selected option
      const validation = validateField(question, option);
      if (validation.isValid) {
        onAnswer(question, option);
      } else {
        showValidationError(validation.errorMessage || 'Please select a valid option');
      }
    }
  };

  const handleOtherInputChange = (value: string) => {
    setOtherValue(value);
  };

  const handleDoneClick = () => {
    // Validate the "other" input - require at least 3 characters
    if (otherValue.trim().length >= 3) {
      onAnswer(question, 'Other', otherValue);
    } else {
      showValidationError('Please provide at least 3 characters for your response');
    }
  };

  const isDoneEnabled = otherValue.trim().length >= 3;

  return (
    <div>
      <div className="question-box">
        <p>{question}</p>
      </div>
      <div className="options-box">
        {options.map((option, index) => {
          const isActive = selectedOption === option ? 'active' : '';
          const isOtherOption = option.toLowerCase().includes('other');
          
          return (
            <div key={index}>
              <div 
                className={`option ${isOtherOption ? 'other-option' : ''} ${isActive}`}
                onClick={() => handleOptionClick(option)}
              >
                {option}
              </div>
              {isOtherOption && showOtherInput && (
                <div className="other-block show">
                  <div className="">
                    <textarea
                      className="role-other-input"
                      placeholder="Describe your role in detail..."
                      value={otherValue}
                      onChange={(e) => handleOtherInputChange(e.target.value)}
                      rows={3}
                    />
                    <button 
                      className={`done-btn ${isDoneEnabled ? 'enabled' : ''}`}
                      onClick={handleDoneClick}
                      disabled={!isDoneEnabled}
                      title={isDoneEnabled ? 'Click to proceed' : `Need ${3 - otherValue.trim().length} more characters`}
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="btn-row">
        <button className="back-btn" onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  );
};

export default RoleQuestionStep;
