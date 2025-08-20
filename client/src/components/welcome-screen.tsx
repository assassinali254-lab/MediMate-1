import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLocalStorage } from '@/hooks/use-local-storage';

export function WelcomeScreen() {
  const [hasSeenWelcome, setHasSeenWelcome] = useLocalStorage('medimate-welcome-seen', false);
  const [isVisible, setIsVisible] = useState(!hasSeenWelcome);

  const handleGetStarted = () => {
    setHasSeenWelcome(true);
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <Card className="max-w-sm w-full">
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 bg-primary rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to MediMate</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            Your personal medication companion that helps you stay on track with your health routine and never miss a dose.
          </p>
          <Button 
            onClick={handleGetStarted}
            className="w-full"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
