import { format } from 'date-fns';
import { Check, X, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { CalendarView } from '@/components/calendar-view';
import { useMedicationLogs } from '@/hooks/use-medications';

export default function History() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: recentLogs = [] } = useMedicationLogs(today);

  // Mock recent activity data - in a real app, you'd fetch from multiple days
  const mockRecentActivity = [
    {
      id: '1',
      medicationName: 'Lisinopril 10mg',
      status: 'taken',
      time: '9:00 AM',
      date: 'Today'
    },
    {
      id: '2',
      medicationName: 'Metformin 500mg',
      status: 'taken',
      time: '8:00 AM',
      date: 'Today'
    },
    {
      id: '3',
      medicationName: 'Vitamin D3 1000 IU',
      status: 'missed',
      time: '7:00 AM',
      date: 'Today'
    },
    {
      id: '4',
      medicationName: 'Metformin 500mg',
      status: 'taken',
      time: '8:00 PM',
      date: 'Yesterday'
    },
    {
      id: '5',
      medicationName: 'Lisinopril 10mg',
      status: 'taken',
      time: '9:00 AM',
      date: 'Yesterday'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'taken':
        return <Check className="w-4 h-4 text-secondary" />;
      case 'missed':
        return <X className="w-4 h-4 text-error" />;
      default:
        return <Clock className="w-4 h-4 text-accent" />;
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'taken':
        return 'bg-secondary bg-opacity-20 text-secondary';
      case 'missed':
        return 'bg-error bg-opacity-20 text-error';
      default:
        return 'bg-accent bg-opacity-20 text-accent';
    }
  };

  return (
    <div className="p-4 pb-24">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Medication History</h2>
      
      {/* Calendar View */}
      <div className="mb-6">
        <CalendarView />
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="font-medium text-gray-900 dark:text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {mockRecentActivity.map((activity) => (
            <Card key={activity.id}>
              <CardContent className="p-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusBgColor(activity.status)}`}>
                    {getStatusIcon(activity.status)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white" data-testid={`text-activity-medication-${activity.id}`}>
                      {activity.medicationName} {activity.status}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-activity-time-${activity.id}`}>
                      {activity.date} at {activity.time}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {mockRecentActivity.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No activity yet</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Your medication history will appear here once you start tracking your doses.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
