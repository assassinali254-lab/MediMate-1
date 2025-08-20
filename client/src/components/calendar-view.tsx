import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths } from 'date-fns';
import { useMedicationLogs } from '@/hooks/use-medications';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const today = new Date();
  const todayDateString = format(today, 'yyyy-MM-dd');
  const { data: todayLogs = [] } = useMedicationLogs(todayDateString);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  const getStatusIndicators = (date: Date) => {
    // For demo purposes, simulate some data
    // In a real app, you'd fetch logs for each day
    const dateString = format(date, 'yyyy-MM-dd');
    
    if (isSameDay(date, today)) {
      // Use actual today's data
      const taken = todayLogs.filter(log => log.status === 'taken').length;
      const missed = todayLogs.filter(log => log.status === 'missed').length;
      const pending = todayLogs.filter(log => log.status === 'pending').length;
      
      return { taken, missed, pending };
    }
    
    // Mock data for other days
    if (date < today) {
      return {
        taken: Math.floor(Math.random() * 3) + 1,
        missed: Math.random() > 0.7 ? 1 : 0,
        pending: 0
      };
    }
    
    return { taken: 0, missed: 0, pending: 0 };
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-gray-900 dark:text-white">
            {format(currentDate, 'MMMM yyyy')}
          </h3>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateMonth('prev')}
              data-testid="button-prev-month"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateMonth('next')}
              data-testid="button-next-month"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {/* Days of week header */}
          {WEEKDAYS.map(day => (
            <div key={day} className="text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
              {day}
            </div>
          ))}
          
          {/* Empty cells for days before month start */}
          {Array.from({ length: getDay(monthStart) }).map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square p-1" />
          ))}
          
          {/* Calendar days */}
          {daysInMonth.map(date => {
            const dayNumber = format(date, 'd');
            const isToday = isSameDay(date, today);
            const { taken, missed, pending } = getStatusIndicators(date);
            const hasActivity = taken > 0 || missed > 0 || pending > 0;
            
            return (
              <div key={date.toISOString()} className="aspect-square p-1">
                <div className={cn(
                  "w-full h-full rounded-lg flex flex-col items-center justify-center",
                  isToday ? "bg-primary bg-opacity-20 border-2 border-primary" : "bg-gray-100 dark:bg-gray-700",
                  hasActivity && "border border-gray-300 dark:border-gray-600"
                )}>
                  <span className={cn(
                    "text-xs font-medium",
                    isToday ? "text-primary font-bold" : "text-gray-900 dark:text-white"
                  )}>
                    {dayNumber}
                  </span>
                  {hasActivity && (
                    <div className="flex space-x-0.5 mt-1">
                      {Array.from({ length: taken }).map((_, i) => (
                        <div key={`taken-${i}`} className="w-1.5 h-1.5 bg-secondary rounded-full" />
                      ))}
                      {Array.from({ length: missed }).map((_, i) => (
                        <div key={`missed-${i}`} className="w-1.5 h-1.5 bg-error rounded-full" />
                      ))}
                      {Array.from({ length: pending }).map((_, i) => (
                        <div key={`pending-${i}`} className="w-1.5 h-1.5 bg-accent rounded-full" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Legend */}
        <div className="flex items-center justify-center space-x-6 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-secondary rounded-full" />
            <span className="text-xs text-gray-600 dark:text-gray-400">Taken</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-error rounded-full" />
            <span className="text-xs text-gray-600 dark:text-gray-400">Missed</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-accent rounded-full" />
            <span className="text-xs text-gray-600 dark:text-gray-400">Pending</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
