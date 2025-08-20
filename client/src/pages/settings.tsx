import { Download, Trash2, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/components/theme-provider';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { useMedications } from '@/hooks/use-medications';
import { NotificationService } from '@/lib/notifications';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const { data: medications = [] } = useMedications();
  const [notificationsEnabled, setNotificationsEnabled] = useLocalStorage('medimate-notifications', true);
  const [missedDoseAlerts, setMissedDoseAlerts] = useLocalStorage('medimate-missed-alerts', true);

  const handleExportData = () => {
    try {
      const data = {
        medications,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `medimate-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Data exported successfully",
        description: "Your medication data has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "There was an error exporting your data.",
        variant: "destructive",
      });
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      // Clear all localStorage data
      localStorage.removeItem('medimate-medications');
      localStorage.removeItem('medimate-logs');
      localStorage.removeItem('medimate-notifications');
      localStorage.removeItem('medimate-missed-alerts');
      localStorage.removeItem('medimate-browser-alerts');
      
      toast({
        title: "Data cleared",
        description: "All medication data has been removed.",
      });
      
      // Reload the page to reset the app state
      window.location.reload();
    }
  };

  const handleTestMissedDoseAlert = () => {
    // Test missed dose notification
    NotificationService.showMissedDoseAlert('Test Medicine', '500mg', '12:00 PM');
    
    toast({
      title: "Test alert sent",
      description: "Check for the missed dose notification.",
    });
  };

  return (
    <div className="p-4 pb-24">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Settings</h2>
      
      <div className="space-y-6">
        {/* Appearance */}
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Appearance</h3>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Switch between light and dark themes
                  </p>
                </div>
                <Switch
                  checked={theme === 'dark'}
                  onCheckedChange={toggleTheme}
                  data-testid="switch-dark-mode"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notifications */}
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Notifications</h3>
          <Card>
            <CardContent className="p-0">
              <div className="p-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Medication Reminders</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get notified when it's time to take medicine
                  </p>
                </div>
                <Switch
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                  data-testid="switch-medication-reminders"
                />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Missed Dose Alerts</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get reminded when you miss a dose
                  </p>
                </div>
                <Switch
                  checked={missedDoseAlerts}
                  onCheckedChange={setMissedDoseAlerts}
                  data-testid="switch-missed-dose-alerts"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data Management */}
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">Data Management</h3>
          <div className="space-y-3">
            <Button
              variant="outline"
              onClick={handleExportData}
              className="w-full justify-start h-auto p-4"
              data-testid="button-export-data"
            >
              <div className="flex items-center justify-between w-full">
                <div className="text-left">
                  <p className="font-medium">Export Data</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Download your medication data
                  </p>
                </div>
                <Download className="w-5 h-5 text-gray-400" />
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={handleTestMissedDoseAlert}
              className="w-full justify-start h-auto p-4 border-accent text-accent hover:bg-yellow-50 dark:hover:bg-yellow-900 dark:hover:bg-opacity-10"
              data-testid="button-test-missed-dose"
            >
              <div className="flex items-center justify-between w-full">
                <div className="text-left">
                  <p className="font-medium">Test Missed Dose Alert</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    Test the notification system
                  </p>
                </div>
                <Bell className="w-5 h-5 text-accent" />
              </div>
            </Button>
            
            <Button
              variant="outline"
              onClick={handleClearData}
              className="w-full justify-start h-auto p-4 border-error text-error hover:bg-red-50 dark:hover:bg-red-900 dark:hover:bg-opacity-10"
              data-testid="button-clear-data"
            >
              <div className="flex items-center justify-between w-full">
                <div className="text-left">
                  <p className="font-medium">Clear All Data</p>
                  <p className="text-sm text-red-400">
                    Permanently delete all medication data
                  </p>
                </div>
                <Trash2 className="w-5 h-5 text-error" />
              </div>
            </Button>
          </div>
        </div>

        {/* About */}
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">About</h3>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full mx-auto mb-3 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">MediMate</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Version 1.0.0</p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  Your personal medication companion
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
