import { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { MissedDoseChecker } from '@/lib/missed-dose-checker';

interface MissedDoseAlert {
  id: string;
  medicationName: string;
  dosage: string;
  scheduledTime: string;
  date: string;
  timestamp: string;
  dismissed: boolean;
}

interface BrowserAlert {
  id: string;
  message: string;
  timestamp: string;
  dismissed: boolean;
}

export function MissedDoseAlerts() {
  const [alerts, setAlerts] = useState<MissedDoseAlert[]>([]);
  const [browserAlerts, setBrowserAlerts] = useState<BrowserAlert[]>([]);

  useEffect(() => {
    // Load initial alerts
    loadAlerts();

    // Listen for new missed dose alerts
    const handleMissedDoseAlert = (event: CustomEvent) => {
      setAlerts(prev => [...prev, event.detail]);
    };

    // Listen for new browser alerts
    const handleBrowserAlert = (event: CustomEvent) => {
      setBrowserAlerts(prev => [...prev, event.detail]);
    };

    window.addEventListener('missedDoseAlert', handleMissedDoseAlert as EventListener);
    window.addEventListener('browserAlert', handleBrowserAlert as EventListener);

    return () => {
      window.removeEventListener('missedDoseAlert', handleMissedDoseAlert as EventListener);
      window.removeEventListener('browserAlert', handleBrowserAlert as EventListener);
    };
  }, []);

  const loadAlerts = () => {
    const missedAlerts = MissedDoseChecker.getMissedDoseAlerts().filter(alert => !alert.dismissed);
    setAlerts(missedAlerts);

    const browserAlerts = JSON.parse(localStorage.getItem('medimate-browser-alerts') || '[]')
      .filter((alert: BrowserAlert) => !alert.dismissed);
    setBrowserAlerts(browserAlerts);
  };

  const dismissAlert = (alertId: string, type: 'missed' | 'browser') => {
    if (type === 'missed') {
      MissedDoseChecker.dismissAlert(alertId);
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } else {
      const alerts = JSON.parse(localStorage.getItem('medimate-browser-alerts') || '[]');
      const updatedAlerts = alerts.map((alert: BrowserAlert) =>
        alert.id === alertId ? { ...alert, dismissed: true } : alert
      );
      localStorage.setItem('medimate-browser-alerts', JSON.stringify(updatedAlerts));
      setBrowserAlerts(prev => prev.filter(alert => alert.id !== alertId));
    }
  };

  const allActiveAlerts = [...alerts, ...browserAlerts];

  if (allActiveAlerts.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 w-full max-w-md px-4 z-50">
      <div className="space-y-2">
        {alerts.map((alert) => (
          <Alert key={alert.id} className="border-error bg-error bg-opacity-10">
            <AlertTriangle className="h-4 w-4 text-error" />
            <AlertDescription className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-medium text-error">Missed Dose</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {alert.medicationName} {alert.dosage} at {alert.scheduledTime}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 hover:bg-error hover:text-white"
                onClick={() => dismissAlert(alert.id, 'missed')}
                data-testid={`button-dismiss-missed-${alert.id}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </AlertDescription>
          </Alert>
        ))}

        {browserAlerts.map((alert) => (
          <Alert key={alert.id} className="border-accent bg-accent bg-opacity-10">
            <AlertTriangle className="h-4 w-4 text-accent" />
            <AlertDescription className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-accent font-medium">
                  {alert.message}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 hover:bg-accent hover:text-white"
                onClick={() => dismissAlert(alert.id, 'browser')}
                data-testid={`button-dismiss-browser-${alert.id}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </AlertDescription>
          </Alert>
        ))}
      </div>
    </div>
  );
}