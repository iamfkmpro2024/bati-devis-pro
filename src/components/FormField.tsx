'use client';

import React, { forwardRef, useState, useCallback } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'password' | 'textarea' | 'select';
  value: any;
  onChange: (value: any) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  options?: { value: string; label: string }[]; // Pour les selects
  rows?: number; // Pour les textareas
  min?: number;
  max?: number;
  step?: number;
  autoComplete?: string;
  helpText?: string;
  showPasswordToggle?: boolean;
}

const FormField = forwardRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, FormFieldProps>(
  ({
    label,
    name,
    type = 'text',
    value,
    onChange,
    onBlur,
    onFocus,
    error,
    placeholder,
    required = false,
    disabled = false,
    className = '',
    options = [],
    rows = 3,
    min,
    max,
    step,
    autoComplete,
    helpText,
    showPasswordToggle = false
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = useCallback(() => {
      setIsFocused(true);
      onFocus?.();
    }, [onFocus]);

    const handleBlur = useCallback(() => {
      setIsFocused(false);
      onBlur?.();
    }, [onBlur]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const newValue = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
      onChange(newValue);
    }, [onChange, type]);

    const togglePasswordVisibility = useCallback(() => {
      setShowPassword(prev => !prev);
    }, []);

    const inputType = type === 'password' && showPassword ? 'text' : type;
    const hasError = Boolean(error);
    const isRequired = required;

    // Classes CSS communes
    const baseInputClasses = `
      w-full px-3 py-2 border rounded-lg transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
      disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500
      dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400
      dark:focus:ring-blue-400 dark:focus:border-blue-400 dark:disabled:bg-gray-800
      ${hasError 
        ? 'border-red-500 bg-red-50 focus:ring-red-500 focus:border-red-500 dark:border-red-500 dark:bg-red-900/20 dark:focus:ring-red-400 dark:focus:border-red-400' 
        : isFocused 
          ? 'border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20' 
          : 'border-gray-300 bg-white hover:border-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:hover:border-gray-500'
      }
      ${className}
    `;

    const labelClasses = `
      block text-sm font-medium mb-1 transition-colors duration-200
      ${hasError ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}
      ${isFocused ? 'text-blue-700 dark:text-blue-400' : ''}
    `;

    const renderInput = () => {
      if (type === 'textarea') {
        return (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            id={name}
            name={name}
            value={value || ''}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            required={isRequired}
            disabled={disabled}
            rows={rows}
            autoComplete={autoComplete}
            className={baseInputClasses}
          />
        );
      }

      if (type === 'select') {
        return (
          <select
            ref={ref as React.Ref<HTMLSelectElement>}
            id={name}
            name={name}
            value={value || ''}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            required={isRequired}
            disabled={disabled}
            className={baseInputClasses}
          >
            <option value="">{placeholder || 'Sélectionnez une option'}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      }

      return (
         <div className="relative">
           <input
             ref={ref as React.Ref<HTMLInputElement>}
             id={name}
             name={name}
             type={inputType}
             value={value || ''}
             onChange={handleChange}
             onFocus={handleFocus}
             onBlur={handleBlur}
             placeholder={placeholder}
             required={isRequired}
             disabled={disabled}
             min={min}
             max={max}
             step={step}
             autoComplete={autoComplete}
             className={`${baseInputClasses} ${type === 'password' && showPasswordToggle ? 'pr-10' : ''}`}
           />
           
           {type === 'password' && showPasswordToggle && (
             <button
               type="button"
               onClick={togglePasswordVisibility}
               className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
               tabIndex={-1}
             >
               {showPassword ? (
                 <EyeOff className="w-4 h-4" />
               ) : (
                 <Eye className="w-4 h-4" />
               )}
             </button>
           )}
         </div>
       );
    };

    return (
      <div className="space-y-1">
        <label htmlFor={name} className={labelClasses}>
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
        
        {renderInput()}
        
        {/* Messages d'aide et d'erreur */}
         <div className="min-h-[20px]">
           {hasError ? (
             <div className="flex items-start space-x-1 text-red-600 dark:text-red-400 text-sm animate-fadeIn">
               <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
               <span>{error}</span>
             </div>
           ) : helpText ? (
             <p className="text-gray-500 dark:text-gray-400 text-sm">{helpText}</p>
           ) : null}
         </div>
      </div>
    );
  }
);

FormField.displayName = 'FormField';

export default FormField;

// Composant spécialisé pour les champs de montant
export const AmountField = forwardRef<HTMLInputElement, Omit<FormFieldProps, 'type'> & { currency?: string }>(
  ({ currency = 'CDF', ...props }, ref) => {
    return (
      <div className="relative">
        <FormField
          {...props}
          ref={ref}
          type="number"
          step={0.01}
          min={0}
          className={`pr-12 ${props.className || ''}`}
        />
        {currency && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span className="text-gray-500 text-sm font-medium">{currency}</span>
          </div>
        )}
      </div>
    );
  }
);

AmountField.displayName = 'AmountField';

// Composant spécialisé pour les champs de pourcentage
export const PercentageField = forwardRef<HTMLInputElement, Omit<FormFieldProps, 'type'>>(
  (props, ref) => {
    return (
      <div className="relative">
        <FormField
          {...props}
          ref={ref}
          type="number"
          step={0.1}
          min={0}
          max={100}
          className={`pr-8 ${props.className || ''}`}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <span className="text-gray-500 text-sm font-medium">%</span>
        </div>
      </div>
    );
  }
);

PercentageField.displayName = 'PercentageField';

// Composant pour les champs avec validation en temps réel
interface ValidatedFormFieldProps extends FormFieldProps {
  validationRule?: any;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceMs?: number;
}

export const ValidatedFormField = forwardRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, ValidatedFormFieldProps>(
  ({
    validationRule,
    validateOnChange = false,
    validateOnBlur = true,
    debounceMs = 300,
    onBlur,
    onChange,
    ...props
  }, ref) => {
    const [localError, setLocalError] = useState<string | null>(null);
    const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

    const validateValue = useCallback(async (value: any) => {
      if (!validationRule) return;

      const { validateField } = await import('../utils/validation');
      const error = validateField(props.name, value, validationRule);
      setLocalError(error ? error.message : null);
    }, [validationRule, props.name]);

    const handleChange = useCallback((value: any) => {
      onChange(value);

      if (validateOnChange && validationRule) {
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }

        const timer = setTimeout(() => {
          validateValue(value);
        }, debounceMs);

        setDebounceTimer(timer);
      }
    }, [onChange, validateOnChange, validationRule, validateValue, debounceMs, debounceTimer]);

    const handleBlur = useCallback(() => {
      onBlur?.();

      if (validateOnBlur && validationRule) {
        validateValue(props.value);
      }
    }, [onBlur, validateOnBlur, validationRule, validateValue, props.value]);

    // Nettoyage du timer
    React.useEffect(() => {
      return () => {
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }
      };
    }, [debounceTimer]);

    const displayError = props.error || localError;

    return (
      <FormField
        {...props}
        ref={ref}
        error={displayError}
        onChange={handleChange}
        onBlur={handleBlur}
      />
    );
  }
);

ValidatedFormField.displayName = 'ValidatedFormField';