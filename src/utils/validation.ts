// Types pour la validation
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  custom?: (value: any) => boolean;
  message?: string;
}

export interface ValidationSchema {
  [key: string]: ValidationRule;
}

export interface ValidationError {
  field: string;
  message: string;
  type: 'required' | 'minLength' | 'maxLength' | 'pattern' | 'min' | 'max' | 'custom';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  fieldErrors: { [key: string]: string };
}

// Messages d'erreur par défaut
const defaultMessages = {
  required: 'Ce champ est obligatoire',
  minLength: 'Ce champ doit contenir au moins {min} caractères',
  maxLength: 'Ce champ ne peut pas dépasser {max} caractères',
  pattern: 'Le format de ce champ n\'est pas valide',
  min: 'La valeur doit être supérieure ou égale à {min}',
  max: 'La valeur doit être inférieure ou égale à {max}',
  custom: 'La valeur n\'est pas valide'
};

// Fonction principale de validation
export function validateForm(data: any, schema: ValidationSchema): ValidationResult {
  const errors: ValidationError[] = [];
  const fieldErrors: { [key: string]: string } = {};

  for (const [fieldName, rule] of Object.entries(schema)) {
    const value = data[fieldName];
    const fieldError = validateField(fieldName, value, rule);
    
    if (fieldError) {
      errors.push(fieldError);
      fieldErrors[fieldName] = fieldError.message;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors
  };
}

// Validation d'un champ individuel
export function validateField(fieldName: string, value: any, rule: ValidationRule): ValidationError | null {
  // Vérification required
  if (rule.required && (value === undefined || value === null || value === '')) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.required,
      type: 'required'
    };
  }

  // Si la valeur est vide et non requise, pas d'autres validations
  if (!value && !rule.required) {
    return null;
  }

  // Vérification minLength
  if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.minLength.replace('{min}', rule.minLength.toString()),
      type: 'minLength'
    };
  }

  // Vérification maxLength
  if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.maxLength.replace('{max}', rule.maxLength.toString()),
      type: 'maxLength'
    };
  }

  // Vérification pattern
  if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.pattern,
      type: 'pattern'
    };
  }

  // Vérification min (pour les nombres)
  if (rule.min !== undefined && typeof value === 'number' && value < rule.min) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.min.replace('{min}', rule.min.toString()),
      type: 'min'
    };
  }

  // Vérification max (pour les nombres)
  if (rule.max !== undefined && typeof value === 'number' && value > rule.max) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.max.replace('{max}', rule.max.toString()),
      type: 'max'
    };
  }

  // Vérification custom
  if (rule.custom && !rule.custom(value)) {
    return {
      field: fieldName,
      message: rule.message || defaultMessages.custom,
      type: 'custom'
    };
  }

  return null;
}

// Schémas de validation prédéfinis
export const devisValidationSchema: ValidationSchema = {
  clientName: {
    required: true,
    minLength: 2,
    maxLength: 100,
    message: 'Le nom du client doit contenir entre 2 et 100 caractères'
  },
  clientEmail: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Veuillez saisir une adresse email valide'
  },
  clientPhone: {
    required: false,
    pattern: /^[\+]?[0-9\s\-\(\)]{8,15}$/,
    message: 'Veuillez saisir un numéro de téléphone valide'
  },
  clientAddress: {
    required: true,
    minLength: 10,
    maxLength: 200,
    message: 'L\'adresse doit contenir entre 10 et 200 caractères'
  },
  projectName: {
    required: true,
    minLength: 3,
    maxLength: 100,
    message: 'Le nom du projet doit contenir entre 3 et 100 caractères'
  },
  projectDescription: {
    required: false,
    maxLength: 500,
    message: 'La description ne peut pas dépasser 500 caractères'
  },
  projectLocation: {
    required: true,
    minLength: 5,
    maxLength: 150,
    message: 'L\'emplacement doit contenir entre 5 et 150 caractères'
  },
  taxRate: {
    required: true,
    min: 0,
    max: 100,
    message: 'Le taux de TVA doit être entre 0 et 100%'
  },
  discountRate: {
    required: false,
    min: 0,
    max: 100,
    message: 'Le taux de remise doit être entre 0 et 100%'
  }
};

export const devisItemValidationSchema: ValidationSchema = {
  description: {
    required: true,
    minLength: 3,
    maxLength: 200,
    message: 'La description doit contenir entre 3 et 200 caractères'
  },
  quantity: {
    required: true,
    min: 0.01,
    max: 999999,
    message: 'La quantité doit être supérieure à 0'
  },
  unitPrice: {
    required: true,
    min: 0.01,
    max: 999999999,
    message: 'Le prix unitaire doit être supérieur à 0'
  },
  unit: {
    required: true,
    minLength: 1,
    maxLength: 20,
    message: 'L\'unité doit être spécifiée (ex: m², pièce, ml)'
  }
};

// Validation spécifique pour les étapes du devis
export function validateDevisStep(step: number, devis: any): ValidationResult {
  switch (step) {
    case 1: // Informations client
      return validateForm(devis, {
        clientName: devisValidationSchema.clientName,
        clientEmail: devisValidationSchema.clientEmail,
        clientPhone: devisValidationSchema.clientPhone,
        clientAddress: devisValidationSchema.clientAddress
      });

    case 2: // Informations projet
      return validateForm(devis, {
        projectName: devisValidationSchema.projectName,
        projectDescription: devisValidationSchema.projectDescription,
        projectLocation: devisValidationSchema.projectLocation
      });

    case 3: // Éléments du devis
      const itemsErrors: ValidationError[] = [];
      const itemsFieldErrors: { [key: string]: string } = {};

      if (!devis.items || devis.items.length === 0) {
        itemsErrors.push({
          field: 'items',
          message: 'Le devis doit contenir au moins un élément',
          type: 'required'
        });
        itemsFieldErrors['items'] = 'Le devis doit contenir au moins un élément';
      } else {
        devis.items.forEach((item: any, index: number) => {
          const itemValidation = validateForm(item, devisItemValidationSchema);
          itemValidation.errors.forEach(error => {
            itemsErrors.push({
              ...error,
              field: `items[${index}].${error.field}`
            });
            itemsFieldErrors[`items[${index}].${error.field}`] = error.message;
          });
        });
      }

      return {
        isValid: itemsErrors.length === 0,
        errors: itemsErrors,
        fieldErrors: itemsFieldErrors
      };

    case 4: // Récapitulatif et paramètres
      return validateForm(devis, {
        taxRate: devisValidationSchema.taxRate,
        discountRate: devisValidationSchema.discountRate
      });

    default:
      return { isValid: true, errors: [], fieldErrors: {} };
  }
}

// Utilitaires pour la validation en temps réel
export function createFieldValidator(fieldName: string, rule: ValidationRule) {
  return (value: any) => validateField(fieldName, value, rule);
}

// Validation des emails
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validation des numéros de téléphone
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,15}$/;
  return phoneRegex.test(phone);
}

// Validation des montants
export function isValidAmount(amount: number): boolean {
  return !isNaN(amount) && amount >= 0 && amount <= 999999999;
}

// Validation des pourcentages
export function isValidPercentage(percentage: number): boolean {
  return !isNaN(percentage) && percentage >= 0 && percentage <= 100;
}

// Nettoyage des données avant validation
export function sanitizeFormData(data: any): any {
  const sanitized = { ...data };
  
  // Nettoyer les chaînes de caractères
  Object.keys(sanitized).forEach(key => {
    if (typeof sanitized[key] === 'string') {
      sanitized[key] = sanitized[key].trim();
    }
  });

  // Convertir les nombres
  if (sanitized.taxRate) sanitized.taxRate = parseFloat(sanitized.taxRate);
  if (sanitized.discountRate) sanitized.discountRate = parseFloat(sanitized.discountRate);

  return sanitized;
}