export class NotificationService {
  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  static async showMedicationReminder(medicationName: string, dosage: string): Promise<void> {
    const hasPermission = await this.requestPermission();
    
    if (hasPermission) {
      const notification = new Notification('MediMate Reminder', {
        body: `Time to take your ${medicationName} ${dosage}`,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'medication-reminder',
        requireInteraction: true
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }

  static async showMissedDoseAlert(medicationName: string, dosage: string, scheduledTime: string): Promise<void> {
    const hasPermission = await this.requestPermission();
    
    if (hasPermission) {
      const notification = new Notification('MediMate - Missed Dose', {
        body: `You missed your ${medicationName} ${dosage} scheduled for ${scheduledTime}`,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'missed-dose-alert',
        requireInteraction: true
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } else {
      // Fallback: Show browser alert if notifications not supported
      this.showBrowserAlert(`Missed Dose: ${medicationName} ${dosage} was scheduled for ${scheduledTime}`);
    }
  }

  static showBrowserAlert(message: string): void {
    // Store alert for display in UI
    const alerts = JSON.parse(localStorage.getItem('medimate-browser-alerts') || '[]');
    const newAlert = {
      id: Date.now().toString(),
      message,
      timestamp: new Date().toISOString(),
      dismissed: false
    };
    alerts.push(newAlert);
    localStorage.setItem('medimate-browser-alerts', JSON.stringify(alerts));
    
    // Dispatch event for UI to pick up
    window.dispatchEvent(new CustomEvent('browserAlert', { detail: newAlert }));
  }

  static scheduleReminder(medicationName: string, dosage: string, time: string): void {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    const scheduledTime = new Date(now);
    scheduledTime.setHours(hours, minutes, 0, 0);
    
    // If the time has passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }
    
    const timeUntilReminder = scheduledTime.getTime() - now.getTime();
    
    setTimeout(() => {
      this.showMedicationReminder(medicationName, dosage);
    }, timeUntilReminder);
  }
}
