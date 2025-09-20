import { useEffect, useRef, useCallback } from 'react';
import { Devis } from '@/types/devis';

interface UseAutoSaveOptions {
  data: Partial<Devis>;
  onSave: (data: Partial<Devis>) => Promise<void>;
  delay?: number; // Délai en millisecondes avant sauvegarde
  enabled?: boolean;
  storageKey?: string; // Clé pour le localStorage
}

interface UseAutoSaveReturn {
  saveNow: () => Promise<void>;
  clearAutoSave: () => void;
  lastSaved: Date | null;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
}

export function useAutoSave({
  data,
  onSave,
  delay = 3000, // 3 secondes par défaut
  enabled = true,
  storageKey = 'devis-autosave'
}: UseAutoSaveOptions): UseAutoSaveReturn {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedRef = useRef<Date | null>(null);
  const isSavingRef = useRef(false);
  const lastDataRef = useRef<string>('');
  const hasUnsavedChangesRef = useRef(false);

  // Sauvegarde dans le localStorage
  const saveToLocalStorage = useCallback((data: Partial<Devis>) => {
    try {
      const saveData = {
        data,
        timestamp: new Date().toISOString(),
        version: '1.0'
      };
      localStorage.setItem(storageKey, JSON.stringify(saveData));
    } catch (error) {
      console.warn('Erreur lors de la sauvegarde locale:', error);
    }
  }, [storageKey]);

  // Récupération depuis le localStorage
  const loadFromLocalStorage = useCallback((): Partial<Devis> | null => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.data;
      }
    } catch (error) {
      console.warn('Erreur lors du chargement local:', error);
    }
    return null;
  }, [storageKey]);

  // Fonction de sauvegarde immédiate
  const saveNow = useCallback(async () => {
    if (isSavingRef.current || !enabled) return;

    try {
      isSavingRef.current = true;
      await onSave(data);
      lastSavedRef.current = new Date();
      hasUnsavedChangesRef.current = false;
      
      // Sauvegarder aussi localement
      saveToLocalStorage(data);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      throw error;
    } finally {
      isSavingRef.current = false;
    }
  }, [data, onSave, enabled, saveToLocalStorage]);

  // Nettoyage de la sauvegarde automatique
  const clearAutoSave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Erreur lors du nettoyage:', error);
    }
  }, [storageKey]);

  // Effet pour la sauvegarde automatique
  useEffect(() => {
    if (!enabled) return;

    const currentDataString = JSON.stringify(data);
    
    // Vérifier si les données ont changé
    if (currentDataString !== lastDataRef.current) {
      lastDataRef.current = currentDataString;
      hasUnsavedChangesRef.current = true;

      // Annuler le timeout précédent
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Programmer une nouvelle sauvegarde
      timeoutRef.current = setTimeout(() => {
        saveNow().catch(console.error);
      }, delay);

      // Sauvegarder immédiatement dans le localStorage
      saveToLocalStorage(data);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, delay, enabled, saveNow, saveToLocalStorage]);

  // Nettoyage au démontage
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    saveNow,
    clearAutoSave,
    lastSaved: lastSavedRef.current,
    isSaving: isSavingRef.current,
    hasUnsavedChanges: hasUnsavedChangesRef.current
  };
}

// Hook pour récupérer une sauvegarde automatique
export function useAutoSaveRecovery(storageKey: string = 'devis-autosave') {
  const recoverAutoSave = useCallback((): {
    data: Partial<Devis> | null;
    timestamp: string | null;
  } => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          data: parsed.data,
          timestamp: parsed.timestamp
        };
      }
    } catch (error) {
      console.warn('Erreur lors de la récupération:', error);
    }
    return { data: null, timestamp: null };
  }, [storageKey]);

  const clearRecovery = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Erreur lors du nettoyage de la récupération:', error);
    }
  }, [storageKey]);

  return { recoverAutoSave, clearRecovery };
}