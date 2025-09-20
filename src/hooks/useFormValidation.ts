import { useState, useCallback, useEffect } from 'react';
import { 
  ValidationSchema, 
  ValidationResult, 
  validateForm, 
  validateField, 
  sanitizeFormData 
} from '../utils/validation';

interface UseFormValidationOptions {
  schema: ValidationSchema;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  sanitizeOnChange?: boolean;
  debounceMs?: number;
}

interface UseFormValidationReturn {
  errors: { [key: string]: string };
  isValid: boolean;
  isValidating: boolean;
  hasErrors: boolean;
  validate: (data?: any) => ValidationResult;
  validateField: (fieldName: string, value: any) => string | null;
  clearErrors: () => void;
  clearFieldError: (fieldName: string) => void;
  setFieldError: (fieldName: string, message: string) => void;
  getFieldError: (fieldName: string) => string | undefined;
  hasFieldError: (fieldName: string) => boolean;
}

export function useFormValidation(
  initialData: any = {},
  options: UseFormValidationOptions
): UseFormValidationReturn {
  const {
    schema,
    validateOnChange = false,
    validateOnBlur = true,
    sanitizeOnChange = true,
    debounceMs = 300
  } = options;

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isValidating, setIsValidating] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  // Validation complète du formulaire
  const validate = useCallback((data: any = initialData): ValidationResult => {
    setIsValidating(true);
    
    const sanitizedData = sanitizeOnChange ? sanitizeFormData(data) : data;
    const result = validateForm(sanitizedData, schema);
    
    setErrors(result.fieldErrors);
    setIsValidating(false);
    
    return result;
  }, [schema, sanitizeOnChange, initialData]);

  // Validation d'un champ individuel
  const validateSingleField = useCallback((fieldName: string, value: any): string | null => {
    const rule = schema[fieldName];
    if (!rule) return null;

    const sanitizedValue = sanitizeOnChange && typeof value === 'string' ? value.trim() : value;
    const error = validateField(fieldName, sanitizedValue, rule);
    
    return error ? error.message : null;
  }, [schema, sanitizeOnChange]);

  // Validation avec debounce
  const debouncedValidateField = useCallback((fieldName: string, value: any) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timer = setTimeout(() => {
      const errorMessage = validateSingleField(fieldName, value);
      
      setErrors(prev => {
        const newErrors = { ...prev };
        if (errorMessage) {
          newErrors[fieldName] = errorMessage;
        } else {
          delete newErrors[fieldName];
        }
        return newErrors;
      });
    }, debounceMs);

    setDebounceTimer(timer);
  }, [validateSingleField, debounceMs, debounceTimer]);

  // Validation immédiate d'un champ
  const validateFieldImmediate = useCallback((fieldName: string, value: any): string | null => {
    const errorMessage = validateSingleField(fieldName, value);
    
    setErrors(prev => {
      const newErrors = { ...prev };
      if (errorMessage) {
        newErrors[fieldName] = errorMessage;
      } else {
        delete newErrors[fieldName];
      }
      return newErrors;
    });

    return errorMessage;
  }, [validateSingleField]);

  // Effacer toutes les erreurs
  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  // Effacer l'erreur d'un champ spécifique
  const clearFieldError = useCallback((fieldName: string) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  // Définir une erreur pour un champ
  const setFieldError = useCallback((fieldName: string, message: string) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: message
    }));
  }, []);

  // Obtenir l'erreur d'un champ
  const getFieldError = useCallback((fieldName: string): string | undefined => {
    return errors[fieldName];
  }, [errors]);

  // Vérifier si un champ a une erreur
  const hasFieldError = useCallback((fieldName: string): boolean => {
    return Boolean(errors[fieldName]);
  }, [errors]);

  // Nettoyage du timer au démontage
  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  const isValid = Object.keys(errors).length === 0;
  const hasErrors = Object.keys(errors).length > 0;

  return {
    errors,
    isValid,
    isValidating,
    hasErrors,
    validate,
    validateField: validateOnChange ? debouncedValidateField : validateFieldImmediate,
    clearErrors,
    clearFieldError,
    setFieldError,
    getFieldError,
    hasFieldError
  };
}

// Hook spécialisé pour la validation des étapes de devis
export function useDevisStepValidation(step: number, devisData: any) {
  const [stepErrors, setStepErrors] = useState<{ [key: string]: string }>({});
  const [isStepValid, setIsStepValid] = useState(false);

  const validateStep = useCallback(() => {
    // Import dynamique pour éviter les dépendances circulaires
    import('../utils/validation').then(({ validateDevisStep }) => {
      const result = validateDevisStep(step, devisData);
      setStepErrors(result.fieldErrors);
      setIsStepValid(result.isValid);
    });
  }, [step, devisData]);

  useEffect(() => {
    validateStep();
  }, [validateStep]);

  return {
    stepErrors,
    isStepValid,
    validateStep,
    clearStepErrors: () => setStepErrors({}),
    getStepError: (fieldName: string) => stepErrors[fieldName],
    hasStepError: (fieldName: string) => Boolean(stepErrors[fieldName])
  };
}

// Hook pour la validation en temps réel avec gestion des états
export function useRealTimeValidation(
  fieldName: string,
  value: any,
  rule: any,
  options: {
    validateOnMount?: boolean;
    debounceMs?: number;
  } = {}
) {
  const { validateOnMount = false, debounceMs = 300 } = options;
  
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [hasBeenTouched, setHasBeenTouched] = useState(false);

  const validateValue = useCallback(async (val: any) => {
    setIsValidating(true);
    
    // Simulation d'une validation asynchrone si nécessaire
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const { validateField } = await import('../utils/validation');
    const validationError = validateField(fieldName, val, rule);
    
    setError(validationError ? validationError.message : null);
    setIsValidating(false);
  }, [fieldName, rule]);

  // Debounced validation
  useEffect(() => {
    if (!hasBeenTouched && !validateOnMount) return;

    const timer = setTimeout(() => {
      validateValue(value);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [value, validateValue, debounceMs, hasBeenTouched, validateOnMount]);

  const touch = useCallback(() => {
    setHasBeenTouched(true);
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setHasBeenTouched(false);
    setIsValidating(false);
  }, []);

  return {
    error,
    isValidating,
    hasBeenTouched,
    isValid: !error,
    touch,
    reset,
    validate: () => validateValue(value)
  };
}