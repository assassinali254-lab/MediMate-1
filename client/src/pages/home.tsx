import { format } from 'date-fns';
import { Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MedicationCard } from '@/components/medication-card';
import { useDailyStatus } from '@/hooks/use-medications';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { data: dailyStatus = [], isLoading } = useDailyStatus(today);

  const nextDose = dailyStatus.find(status => status.nextDose)?.nextDose;
  const nextMedication = dailyStatus.find(status => status.nextDose);

  const stats = {
    taken: dailyStatus.reduce((acc, status) => 
      acc + status.logs.filter(log => log.status === 'taken').length, 0),
    missed: dailyStatus.reduce((acc, status) => 
      acc + status.logs.filter(log => log.status === 'missed').length, 0),
    pending: dailyStatus.reduce((acc, status) => {
      const now = new Date();
      const currentTime = format(now, 'HH:mm');
      return acc + status.scheduledTimes.filter(time => {
        const hasLog = status.logs.some(log => log.scheduledTime === time);
        return !hasLog && time <= currentTime;
      }).length;
    }, 0)
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">MediMate</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400" data-testid="text-current-date">
              {format(new Date(), 'EEEE, MMMM d')}
            </p>
          </div>
        </div>
        <button className="relative p-2 text-gray-600 dark:text-gray-400 hover:text-primary transition-colors">
          <Clock className="w-6 h-6" />
          {stats.pending > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-white text-xs rounded-full flex items-center justify-center">
              {stats.pending}
            </span>
          )}
        </button>
      </div>

      {/* Next Dose Alert */}
      {nextDose && nextMedication && (
        <Card className="mb-6 bg-accent bg-opacity-10 border-l-4 border-l-accent">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-accent" data-testid="text-next-dose">
                  Next dose at {nextDose}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400" data-testid="text-next-medication">
                  {nextMedication.medication.name} {nextMedication.medication.dosage}
                </p>
              </div>
              <Clock className="w-5 h-5 text-accent" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Today's Medications */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Today's Medications</h2>
        
        {dailyStatus.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No medications scheduled</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Start by adding your first medication to begin tracking your health routine.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {dailyStatus.map((status) => (
              <MedicationCard key={status.medication.id} dailyStatus={status} />
            ))}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          <Card>
            <CardContent className="p-3 text-center">
              <div className="text-2xl font-bold text-secondary" data-testid="text-stats-taken">
                {stats.taken}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Taken</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <div className="text-2xl font-bold text-error" data-testid="text-stats-missed">
                {stats.missed}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Missed</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <div className="text-2xl font-bold text-accent" data-testid="text-stats-pending">
                {stats.pending}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Pending</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
