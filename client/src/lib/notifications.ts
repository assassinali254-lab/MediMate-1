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
        requireInteraction: true,
        actions: [
          {
            action: 'mark-taken',
            title: 'Mark Taken'
          }
        ]
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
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
