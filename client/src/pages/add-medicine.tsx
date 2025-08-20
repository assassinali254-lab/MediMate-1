import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { useCreateMedication } from '@/hooks/use-medications';
import { useToast } from '@/hooks/use-toast';
import { insertMedicationSchema } from '@shared/schema';
import { NotificationService } from '@/lib/notifications';

const formSchema = insertMedicationSchema.extend({
  times: z.array(z.string()).min(1, 'At least one time is required'),
});

type FormData = z.infer<typeof formSchema>;

export default function AddMedicine() {
  const [times, setTimes] = useState(['08:00']);
  const { toast } = useToast();
  const createMedication = useCreateMedication();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      dosage: '',
      frequency: '',
      times: ['08:00'],
      startDate: format(new Date(), 'yyyy-MM-dd'),
      duration: 30,
      durationUnit: 'days',
    },
  });

  const addTimeSlot = () => {
    const newTime = '08:00';
    const updatedTimes = [...times, newTime];
    setTimes(updatedTimes);
    form.setValue('times', updatedTimes);
  };

  const removeTimeSlot = (index: number) => {
    if (times.length > 1) {
      const updatedTimes = times.filter((_, i) => i !== index);
      setTimes(updatedTimes);
      form.setValue('times', updatedTimes);
    }
  };

  const updateTime = (index: number, newTime: string) => {
    const updatedTimes = times.map((time, i) => i === index ? newTime : time);
    setTimes(updatedTimes);
    form.setValue('times', updatedTimes);
  };

  const onSubmit = async (data: FormData) => {
    try {
      await createMedication.mutateAsync(data);
      
      // Schedule notifications for the medication
      data.times.forEach(time => {
        NotificationService.scheduleReminder(data.name, data.dosage, time);
      });

      toast({
        title: "Medication added successfully",
        description: `${data.name} has been added to your medication list.`,
      });

      // Reset form
      form.reset();
      setTimes(['08:00']);
    } catch (error) {
      toast({
        title: "Error adding medication",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-4 pb-24">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Add New Medicine</h2>
      
      <Card>
        <CardContent className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Medicine Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Medicine Name</Label>
              <Input
                id="name"
                placeholder="e.g., Aspirin, Metformin"
                {...form.register('name')}
                data-testid="input-medicine-name"
              />
              {form.formState.errors.name && (
                <p className="text-sm text-error">{form.formState.errors.name.message}</p>
              )}
            </div>

            {/* Dosage */}
            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage</Label>
              <Input
                id="dosage"
                placeholder="e.g., 500mg, 1 tablet"
                {...form.register('dosage')}
                data-testid="input-dosage"
              />
              {form.formState.errors.dosage && (
                <p className="text-sm text-error">{form.formState.errors.dosage.message}</p>
              )}
            </div>

            {/* Frequency */}
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select onValueChange={(value) => form.setValue('frequency', value)}>
                <SelectTrigger data-testid="select-frequency">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="once">Once daily</SelectItem>
                  <SelectItem value="twice">Twice daily</SelectItem>
                  <SelectItem value="three">Three times daily</SelectItem>
                  <SelectItem value="four">Four times daily</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.frequency && (
                <p className="text-sm text-error">{form.formState.errors.frequency.message}</p>
              )}
            </div>

            {/* Times */}
            <div className="space-y-2">
              <Label>Times</Label>
              <div className="space-y-3">
                {times.map((time, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => updateTime(index, e.target.value)}
                      className="flex-1"
                      data-testid={`input-time-${index}`}
                    />
                    {times.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeTimeSlot(index)}
                        className="w-10 h-10 p-0 hover:bg-error hover:text-white hover:border-error"
                        data-testid={`button-remove-time-${index}`}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addTimeSlot}
                  className="w-full border-dashed"
                  data-testid="button-add-time"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Time
                </Button>
              </div>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                {...form.register('startDate')}
                data-testid="input-start-date"
              />
              {form.formState.errors.startDate && (
                <p className="text-sm text-error">{form.formState.errors.startDate.message}</p>
              )}
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label>Duration</Label>
              <div className="flex space-x-3">
                <Input
                  type="number"
                  placeholder="30"
                  className="flex-1"
                  {...form.register('duration', { valueAsNumber: true })}
                  data-testid="input-duration"
                />
                <Select onValueChange={(value) => form.setValue('durationUnit', value)}>
                  <SelectTrigger className="w-32" data-testid="select-duration-unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="days">Days</SelectItem>
                    <SelectItem value="weeks">Weeks</SelectItem>
                    <SelectItem value="months">Months</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={createMedication.isPending}
              data-testid="button-submit-medication"
            >
              {createMedication.isPending ? 'Adding Medicine...' : 'Add Medicine'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
