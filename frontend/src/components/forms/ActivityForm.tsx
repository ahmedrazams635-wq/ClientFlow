import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { activitySchema, type ActivityFormValues } from '@/lib/validation';
import { ACTIVITY_TYPES } from '@/api/types';

interface ActivityFormProps {
  defaultValues?: Partial<ActivityFormValues>;
  onSubmit: (values: ActivityFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
  lockLeadId?: number;
  lockContactId?: number;
}

const TYPE_OPTIONS = ACTIVITY_TYPES.map((t) => ({
  value: t,
  label: t === 'FOLLOW_UP' ? 'Follow-up' : t.charAt(0) + t.slice(1).toLowerCase(),
}));

export function ActivityForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel = 'Save activity',
  lockLeadId,
  lockContactId,
}: ActivityFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      type: 'NOTE',
      completed: false,
      leadId: lockLeadId,
      contactId: lockContactId,
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Type" options={TYPE_OPTIONS} error={errors.type?.message} {...register('type')} />
        <Input
          label="Date & time"
          type="datetime-local"
          required
          error={errors.activityDate?.message}
          {...register('activityDate')}
        />
      </div>
      <Input label="Subject" required error={errors.subject?.message} {...register('subject')} />
      <Textarea label="Description" error={errors.description?.message} {...register('description')} />
      <Input label="Follow-up date" type="datetime-local" error={errors.followUpDate?.message} {...register('followUpDate')} />
      {lockLeadId === undefined && (
        <Input label="Lead ID (optional)" type="number" error={errors.leadId?.message} {...register('leadId')} />
      )}
      {lockContactId === undefined && (
        <Input label="Contact ID (optional)" type="number" error={errors.contactId?.message} {...register('contactId')} />
      )}
      <label className="flex items-center gap-2 text-sm text-ink-primary">
        <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500" {...register('completed')} />
        Completed
      </label>
      <div className="mt-2 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
