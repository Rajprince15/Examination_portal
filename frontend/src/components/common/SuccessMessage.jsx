import React from 'react';
import { CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const SuccessMessage = ({ message, onClose }) => {
  if (!message) return null;
  
  return (
    <Alert className="mb-4 border-green-200 bg-green-50 dark:bg-green-900/20" data-testid="success-message">
      <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
      <AlertDescription className="text-green-800 dark:text-green-200">
        {message}
      </AlertDescription>
    </Alert>
  );
};
