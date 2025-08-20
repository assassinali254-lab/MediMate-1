import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, X, Clock } from 'lucide-react';
import { type DailyMedicationStatus } from '@shared/schema';
import { useMarkMedication } from '@/hooks/use-medications';
import { cn } from '@/lib/utils';

interface MedicationCardProps {
  dailyStatus: DailyMedicationStatus;
}

export function MedicationCard({ dailyStatus }: MedicationCardProps) {
  const { medication, scheduledTimes, logs } = dailyStatus;
  const { markTaken, markMissed } = useMarkMedication();

  const getTimeStatus = (time: string) => {
    const log = logs.find(l => l.scheduledTime === time);
    if (log) {
      return log.status;
    }
    
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    return currentTime > time ? 'pending' : 'upcoming';
  };

  const handleMarkTaken = (time: string) => {
    const existingLog = logs.find(l => l.scheduledTime === time);
    markTaken(medication.id, time, existingLog?.id);
  };

  const handleMarkMissed = (time: string) => {
    const existingLog = logs.find(l => l.scheduledTime === time);
    markMissed(medication.id, time, existingLog?.id);
  };

  const hasMissedDoses = logs.some(log => log.status === 'missed');
  const allDosesTaken = scheduledTimes.every(time => {
    const log = logs.find(l => l.scheduledTime === time);
    return log?.status === 'taken';
  });

  return (
    <Card className={cn(
      "shadow-sm",
      hasMissedDoses && "border-l-4 border-l-error"
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 dark:text-white" data-testid={`text-medication-${medication.name.toLowerCase().replace(/\s+/g, '-')}`}>
              {medication.name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-dosage-${medication.name.toLowerCase().replace(/\s+/g, '-')}`}>
              {medication.dosage}
            </p>
            <div className="flex items-center space-x-2 mt-2 flex-wrap gap-1">
              {scheduledTimes.map((time) => {
                const status = getTimeStatus(time);
                return (
                  <Badge
                    key={time}
                    variant={
                      status === 'taken' ? 'default' :
                      status === 'missed' ? 'destructive' :
                      status === 'pending' ? 'secondary' : 'outline'
                    }
                    className={cn(
                      "text-xs",
                      status === 'taken' && "bg-secondary text-white",
                      status === 'pending' && "bg-accent text-white",
                      status === 'upcoming' && "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                    )}
                    data-testid={`badge-time-${time.replace(':', '')}`}
                  >
                    {status === 'taken' && <Check className="w-3 h-3 mr-1" />}
                    {status === 'missed' && <X className="w-3 h-3 mr-1" />}
                    {status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                    {status === 'taken' && '✓ '}{time}
                    {status === 'missed' && ' - Missed'}
                  </Badge>
                );
              })}
            </div>
          </div>
          
          {!allDosesTaken && (
            <div className="flex space-x-2 ml-4">
              <Button 
                size="sm"
                className="w-12 h-12 bg-secondary hover:bg-green-600 text-white rounded-xl p-0"
                onClick={() => {
                  const nextPendingTime = scheduledTimes.find(time => getTimeStatus(time) === 'pending');
                  if (nextPendingTime) handleMarkTaken(nextPendingTime);
                }}
                data-testid={`button-mark-taken-${medication.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Check className="w-5 h-5" />
              </Button>
              <Button 
                size="sm"
                variant="outline"
                className="w-12 h-12 rounded-xl p-0 hover:bg-error hover:text-white hover:border-error"
                onClick={() => {
                  const nextPendingTime = scheduledTimes.find(time => getTimeStatus(time) === 'pending');
                  if (nextPendingTime) handleMarkMissed(nextPendingTime);
                }}
                data-testid={`button-mark-missed-${medication.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          )}
          
          {allDosesTaken && (
            <div className="w-12 h-12 bg-secondary bg-opacity-20 text-secondary rounded-xl flex items-center justify-center ml-4">
              <Check className="w-5 h-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
