import { format, addMinutes } from 'date-fns';
import { type Medication, type MedicationLog } from '@shared/schema';
import { NotificationService } from './notifications';

export class MissedDoseChecker {
  private static checkInterval: NodeJS.Timeout | null = null;
  private static readonly MISSED_DOSE_THRESHOLD_MINUTES = 15; // Consider dose missed after 15 minutes

  /**
   * Start monitoring for missed doses
   */
  static startMonitoring(): void {
    // Check every 5 minutes
    this.checkInterval = setInterval(() => {
      this.checkForMissedDoses();
    }, 5 * 60 * 1000);

    // Also check immediately
    this.checkForMissedDoses();
  }

  /**
   * Stop monitoring for missed doses
   */
  static stopMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  /**
   * Check for missed doses and send notifications
   */
  static async checkForMissedDoses(): Promise<void> {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const response = await fetch(`/api/daily-status/${today}`);
      const dailyStatus = await response.json();

      const now = new Date();
      const currentTime = format(now, 'HH:mm');

      for (const status of dailyStatus) {
        const { medication, scheduledTimes, logs } = status;

        for (const scheduledTime of scheduledTimes) {
          // Check if this dose time has passed
          const [hours, minutes] = scheduledTime.split(':').map(Number);
          const scheduledDateTime = new Date();
          scheduledDateTime.setHours(hours, minutes, 0, 0);
          
          const missedThreshold = addMinutes(scheduledDateTime, this.MISSED_DOSE_THRESHOLD_MINUTES);

          // If we're past the missed threshold and no log exists for this time
          if (now > missedThreshold) {
            const existingLog = logs.find((log: MedicationLog) => log.scheduledTime === scheduledTime);
            
            if (!existingLog) {
              // This dose is missed - create a log entry and send notification
              await this.markAsMissedAndNotify(medication, scheduledTime, today);
            } else if (existingLog.status === 'pending') {
              // Update pending status to missed
              await this.updateToMissedAndNotify(existingLog.id, medication, scheduledTime);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error checking for missed doses:', error);
    }
  }

  /**
   * Mark a dose as missed and send notification
   */
  private static async markAsMissedAndNotify(
    medication: Medication, 
    scheduledTime: string, 
    date: string
  ): Promise<void> {
    try {
      // Create missed dose log
      await fetch('/api/medication-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: medication.id,
          scheduledTime,
          takenAt: null,
          status: 'missed',
          date,
        }),
      });

      // Send missed dose notification
      await NotificationService.showMissedDoseAlert(medication.name, medication.dosage, scheduledTime);
      
      // Store in localStorage for persistent alerts
      this.storeMissedDoseAlert(medication, scheduledTime, date);
      
    } catch (error) {
      console.error('Error marking dose as missed:', error);
    }
  }

  /**
   * Update existing log to missed status
   */
  private static async updateToMissedAndNotify(
    logId: string,
    medication: Medication,
    scheduledTime: string
  ): Promise<void> {
    try {
      await fetch(`/api/medication-logs/${logId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'missed',
          takenAt: null,
        }),
      });

      await NotificationService.showMissedDoseAlert(medication.name, medication.dosage, scheduledTime);
      this.storeMissedDoseAlert(medication, scheduledTime, format(new Date(), 'yyyy-MM-dd'));
      
    } catch (error) {
      console.error('Error updating dose to missed:', error);
    }
  }

  /**
   * Store missed dose alert in localStorage for persistence
   */
  private static storeMissedDoseAlert(medication: Medication, scheduledTime: string, date: string): void {
    const alerts = JSON.parse(localStorage.getItem('medimate-missed-alerts') || '[]');
    
    const newAlert = {
      id: `${medication.id}-${scheduledTime}-${date}`,
      medicationName: medication.name,
      dosage: medication.dosage,
      scheduledTime,
      date,
      timestamp: new Date().toISOString(),
      dismissed: false,
    };

    alerts.push(newAlert);
    localStorage.setItem('medimate-missed-alerts', JSON.stringify(alerts));

    // Trigger custom event for UI updates
    window.dispatchEvent(new CustomEvent('missedDoseAlert', { detail: newAlert }));
  }

  /**
   * Get all stored missed dose alerts
   */
  static getMissedDoseAlerts(): Array<{
    id: string;
    medicationName: string;
    dosage: string;
    scheduledTime: string;
    date: string;
    timestamp: string;
    dismissed: boolean;
  }> {
    return JSON.parse(localStorage.getItem('medimate-missed-alerts') || '[]');
  }

  /**
   * Dismiss a missed dose alert
   */
  static dismissAlert(alertId: string): void {
    const alerts = this.getMissedDoseAlerts();
    const updatedAlerts = alerts.map(alert => 
      alert.id === alertId ? { ...alert, dismissed: true } : alert
    );
    localStorage.setItem('medimate-missed-alerts', JSON.stringify(updatedAlerts));
  }

  /**
   * Clear old dismissed alerts (older than 7 days)
   */
  static cleanupOldAlerts(): void {
    const alerts = this.getMissedDoseAlerts();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const filteredAlerts = alerts.filter(alert => {
      const alertDate = new Date(alert.timestamp);
      return alertDate > sevenDaysAgo && !alert.dismissed;
    });

    localStorage.setItem('medimate-missed-alerts', JSON.stringify(filteredAlerts));
  }
}