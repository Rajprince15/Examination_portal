import React from 'react';
import { AlertCircle, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export const ErrorMessage = ({ error, title = 'Error', onClose }) => {
  if (!error) return null;
  
  const errorMessage = typeof error === 'string' ? error : error.message || 'Something went wrong';
  
  return (
    <Alert variant="destructive" className="mb-4" data-testid="error-message">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>{errorMessage}</span>
        {onClose && (
          <button onClick={onClose} className="ml-4">
            <XCircle className="h-4 w-4" />
          </button>
        )}
      </AlertDescription>
    </Alert>
  );
};
