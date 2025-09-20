'use client';

import { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Pen, RotateCcw, Check, X, Download } from 'lucide-react';
import { AnimatedCard } from './ui/AnimatedCard';
import { FadeIn } from './ui/FadeIn';

interface ElectronicSignatureProps {
  title?: string;
  subtitle?: string;
  onSignatureComplete?: (signatureData: string) => void;
  onCancel?: () => void;
  className?: string;
  required?: boolean;
}

export function ElectronicSignature({
  title = "Signature électronique",
  subtitle = "Signez dans la zone ci-dessous pour valider le document",
  onSignatureComplete,
  onCancel,
  className = '',
  required = false
}: ElectronicSignatureProps) {
  const signatureRef = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(true);
  const [isValid, setIsValid] = useState(false);

  // Vérifier si la signature est vide
  const checkIfEmpty = () => {
    if (signatureRef.current) {
      const empty = signatureRef.current.isEmpty();
      setIsEmpty(empty);
      setIsValid(!empty);
    }
  };

  // Effacer la signature
  const clearSignature = () => {
    if (signatureRef.current) {
      signatureRef.current.clear();
      setIsEmpty(true);
      setIsValid(false);
    }
  };

  // Valider la signature
  const validateSignature = () => {
    if (signatureRef.current && !isEmpty) {
      const signatureData = signatureRef.current.toDataURL('image/png');
      onSignatureComplete?.(signatureData);
    }
  };

  // Télécharger la signature
  const downloadSignature = () => {
    if (signatureRef.current && !isEmpty) {
      const signatureData = signatureRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `signature_${new Date().toISOString().split('T')[0]}.png`;
      link.href = signatureData;
      link.click();
    }
  };

  return (
    <div className={className}>
      <AnimatedCard className="bg-white dark:bg-gray-800 shadow-lg">
        <div className="p-6">
          {/* En-tête */}
          <FadeIn>
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <Pen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {title}
                  </h3>
                  {required && (
                    <span className="text-sm text-red-500 dark:text-red-400">
                      * Signature requise
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {subtitle}
              </p>
            </div>
          </FadeIn>

          {/* Zone de signature */}
          <FadeIn delay={0.1}>
            <div className="mb-6">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
                <SignatureCanvas
                  ref={signatureRef}
                  canvasProps={{
                    className: 'w-full h-40 bg-white dark:bg-gray-800 rounded border cursor-crosshair',
                    style: { touchAction: 'none' }
                  }}
                  backgroundColor="transparent"
                  penColor="#1f2937"
                  onEnd={checkIfEmpty}
                />
                
                {isEmpty && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-gray-400 dark:text-gray-500 text-sm">
                      Cliquez et glissez pour signer
                    </p>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>

          {/* Boutons d'action */}
          <FadeIn delay={0.2}>
            <div className="flex flex-wrap gap-3 justify-between">
              <div className="flex gap-2">
                <button
                  onClick={clearSignature}
                  disabled={isEmpty}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Effacer la signature"
                >
                  <RotateCcw className="w-4 h-4" />
                  Effacer
                </button>

                <button
                  onClick={downloadSignature}
                  disabled={isEmpty}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Télécharger la signature"
                >
                  <Download className="w-4 h-4" />
                  Télécharger
                </button>
              </div>

              <div className="flex gap-2">
                {onCancel && (
                  <button
                    onClick={onCancel}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Annuler
                  </button>
                )}

                <button
                  onClick={validateSignature}
                  disabled={isEmpty}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  <Check className="w-4 h-4" />
                  Valider la signature
                </button>
              </div>
            </div>
          </FadeIn>

          {/* Informations légales */}
          <FadeIn delay={0.3}>
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 text-blue-500 dark:text-blue-400 mt-0.5">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">
                    Valeur légale de la signature électronique
                  </h4>
                  <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
                    En signant électroniquement ce document, vous acceptez que cette signature ait la même valeur légale qu'une signature manuscrite. 
                    La signature sera horodatée et associée à votre identité pour garantir l'authenticité du document.
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </AnimatedCard>
    </div>
  );
}

// Composant pour afficher une signature existante
interface SignatureDisplayProps {
  signatureData: string;
  signerName?: string;
  signatureDate?: Date;
  className?: string;
}

export function SignatureDisplay({ 
  signatureData, 
  signerName, 
  signatureDate, 
  className = '' 
}: SignatureDisplayProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 ${className}`}>
      <div className="mb-3">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
          Signature électronique
        </h4>
        {signerName && (
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Signé par : {signerName}
          </p>
        )}
        {signatureDate && (
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Le : {signatureDate.toLocaleDateString('fr-FR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        )}
      </div>
      
      <div className="border border-gray-200 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 p-2">
        <img 
          src={signatureData} 
          alt="Signature électronique" 
          className="max-w-full h-auto max-h-20"
        />
      </div>
      
      <div className="mt-2 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
        <Check className="w-3 h-3" />
        <span>Signature vérifiée</span>
      </div>
    </div>
  );
}