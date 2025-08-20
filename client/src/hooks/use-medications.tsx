import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { type Medication, type InsertMedication, type MedicationLog, type InsertMedicationLog, type DailyMedicationStatus } from '@shared/schema';
import { format } from 'date-fns';

export function useMedications() {
  return useQuery<Medication[]>({
    queryKey: ['/api/medications'],
  });
}

export function useDailyStatus(date: string) {
  return useQuery<DailyMedicationStatus[]>({
    queryKey: ['/api/daily-status', date],
  });
}

export function useMedicationLogs(date: string) {
  return useQuery<MedicationLog[]>({
    queryKey: ['/api/medication-logs'],
    queryFn: () => fetch(`/api/medication-logs?date=${date}`).then(res => res.json()),
  });
}

export function useCreateMedication() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (medication: InsertMedication) => {
      const response = await apiRequest('POST', '/api/medications', medication);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/daily-status'] });
    },
  });
}

export function useCreateMedicationLog() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (log: InsertMedicationLog) => {
      const response = await apiRequest('POST', '/api/medication-logs', log);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/daily-status'] });
    },
  });
}

export function useUpdateMedicationLog() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, log }: { id: string; log: Partial<InsertMedicationLog> }) => {
      const response = await apiRequest('PUT', `/api/medication-logs/${id}`, log);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/medication-logs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/daily-status'] });
    },
  });
}

export function useMarkMedication() {
  const createLog = useCreateMedicationLog();
  const updateLog = useUpdateMedicationLog();
  
  return {
    markTaken: (medicationId: string, scheduledTime: string, existingLogId?: string) => {
      const log = {
        medicationId,
        scheduledTime,
        takenAt: new Date(),
        status: 'taken' as const,
        date: format(new Date(), 'yyyy-MM-dd'),
      };
      
      if (existingLogId) {
        updateLog.mutate({ id: existingLogId, log });
      } else {
        createLog.mutate(log);
      }
    },
    
    markMissed: (medicationId: string, scheduledTime: string, existingLogId?: string) => {
      const log = {
        medicationId,
        scheduledTime,
        takenAt: null,
        status: 'missed' as const,
        date: format(new Date(), 'yyyy-MM-dd'),
      };
      
      if (existingLogId) {
        updateLog.mutate({ id: existingLogId, log });
      } else {
        createLog.mutate(log);
      }
    },
  };
}
