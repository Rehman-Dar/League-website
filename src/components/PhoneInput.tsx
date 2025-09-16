'use client';

import React, { useState, useRef, useEffect } from 'react';

interface Country {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
}

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  defaultCountry?: string;
}

const countries: Country[] = [
  { code: 'us', name: 'United States', dialCode: '+1', flag: '🇺🇸' },
  { code: 'pk', name: 'Pakistan', dialCode: '+92', flag: '🇵🇰' },
  { code: 'gb', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧' },
  { code: 'ca', name: 'Canada', dialCode: '+1', flag: '🇨🇦' },
  { code: 'au', name: 'Australia', dialCode: '+61', flag: '🇦🇺' },
  { code: 'de', name: 'Germany', dialCode: '+49', flag: '🇩🇪' },
  { code: 'fr', name: 'France', dialCode: '+33', flag: '🇫🇷' },
  { code: 'in', name: 'India', dialCode: '+91', flag: '🇮🇳' },
  { code: 'jp', name: 'Japan', dialCode: '+81', flag: '🇯🇵' },
  { code: 'cn', name: 'China', dialCode: '+86', flag: '🇨🇳' },
  { code: 'br', name: 'Brazil', dialCode: '+55', flag: '🇧🇷' },
  { code: 'mx', name: 'Mexico', dialCode: '+52', flag: '🇲🇽' },
  { code: 'es', name: 'Spain', dialCode: '+34', flag: '🇪🇸' },
  { code: 'it', name: 'Italy', dialCode: '+39', flag: '🇮🇹' },
  { code: 'ru', name: 'Russia', dialCode: '+7', flag: '🇷🇺' },
  { code: 'sa', name: 'Saudi Arabia', dialCode: '+966', flag: '🇸🇦' },
  { code: 'ae', name: 'UAE', dialCode: '+971', flag: '🇦🇪' },
  { code: 'eg', name: 'Egypt', dialCode: '+20', flag: '🇪🇬' },
  { code: 'za', name: 'South Africa', dialCode: '+27', flag: '🇿🇦' },
  { code: 'ng', name: 'Nigeria', dialCode: '+234', flag: '🇳🇬' },
  { code: 'ke', name: 'Kenya', dialCode: '+254', flag: '🇰🇪' },
  { code: 'tr', name: 'Turkey', dialCode: '+90', flag: '🇹🇷' },
  { code: 'ir', name: 'Iran', dialCode: '+98', flag: '🇮🇷' },
  { code: 'bd', name: 'Bangladesh', dialCode: '+880', flag: '🇧🇩' },
  { code: 'id', name: 'Indonesia', dialCode: '+62', flag: '🇮🇩' },
  { code: 'th', name: 'Thailand', dialCode: '+66', flag: '🇹🇭' },
  { code: 'vn', name: 'Vietnam', dialCode: '+84', flag: '🇻🇳' },
  { code: 'ph', name: 'Philippines', dialCode: '+63', flag: '🇵🇭' },
  { code: 'my', name: 'Malaysia', dialCode: '+60', flag: '🇲🇾' },
  { code: 'sg', name: 'Singapore', dialCode: '+65', flag: '🇸🇬' },
];

const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  placeholder = "Enter phone number",
  defaultCountry = 'us'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    countries.find(c => c.code === defaultCountry) || countries[0]
  );
  const [phoneNumber, setPhoneNumber] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter countries based on search query
  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.dialCode.includes(searchQuery) ||
    country.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle country selection
  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setIsOpen(false);
    setSearchQuery('');
    // Update the full phone number with new country code
    const fullNumber = country.dialCode + phoneNumber;
    onChange(fullNumber);
  };

  // Handle phone number input
  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setPhoneNumber(inputValue);
    // Update the full phone number
    const fullNumber = selectedCountry.dialCode + inputValue;
    onChange(fullNumber);
  };

  // Handle dropdown toggle
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setSearchQuery('');
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Initialize phone number from value prop
  useEffect(() => {
    if (value && value.startsWith(selectedCountry.dialCode)) {
      setPhoneNumber(value.substring(selectedCountry.dialCode.length));
    } else if (value) {
      // Try to find matching country by dial code
      const matchingCountry = countries.find(country => 
        value.startsWith(country.dialCode)
      );
      if (matchingCountry) {
        setSelectedCountry(matchingCountry);
        setPhoneNumber(value.substring(matchingCountry.dialCode.length));
      }
    }
  }, [value, selectedCountry.dialCode]);

  return (
    <div className="phone-input-container" ref={dropdownRef}>
      <div className="phone-input-wrapper">
        {/* Country selector button */}
        <button
          type="button"
          className="country-selector"
          onClick={toggleDropdown}
        >
          <span className="country-flag">{selectedCountry.flag}</span>
          <span className="country-dial-code">{selectedCountry.dialCode}</span>
          <svg
            className={`dropdown-arrow ${isOpen ? 'open' : ''}`}
            width="12"
            height="8"
            viewBox="0 0 12 8"
            fill="none"
          >
            <path
              d="M1 1.5L6 6.5L11 1.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Phone number input */}
        <input
          ref={inputRef}
          type="tel"
          className="phone-number-input"
          placeholder={placeholder}
          value={phoneNumber}
          onChange={handlePhoneNumberChange}
        />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="country-dropdown">
          {/* Search input (minimal) */}
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Search countries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Country list */}
          <div className="country-list">
            {filteredCountries.map((country) => (
              <button
                key={country.code}
                type="button"
                className={`country-option ${
                  country.code === selectedCountry.code ? 'selected' : ''
                }`}
                onClick={() => handleCountrySelect(country)}
              >
                <span className="country-flag">{country.flag}</span>
                <span className="country-name">{country.name}</span>
                <span className="country-dial-code">{country.dialCode}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
