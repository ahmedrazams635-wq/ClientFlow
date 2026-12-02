import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { leadSchema, type LeadFormValues } from '@/lib/validation';
import { LEAD_PRIORITIES, LEAD_STATUSES, type LeadResponse } from '@/api/types';

interface LeadFormProps {
  defaultValues?: Partial<LeadFormValues>;
  isExistingLead?: LeadResponse;
  onSubmit: (values: LeadFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
}

const STATUS_OPTIONS = LEAD_STATUSES.map((s) => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() }));
const PRIORITY_OPTIONS = LEAD_PRIORITIES.map((p) => ({ value: p, label: p.charAt(0) + p.slice(1).toLowerCase() }));

export function LeadForm({ defaultValues, isExistingLead, onSubmit, onCancel, isSubmitting, submitLabel = 'Save lead' }: LeadFormProps) {
  const closed = isExistingLead ? isExistingLead.status === 'WON' || isExistingLead.status === 'LOST' : false;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      status: 'NEW',
      priority: 'MEDIUM',
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <Input label="Name" required error={errors.name?.message} {...register('name')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
        <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Company" error={errors.company?.message} {...register('company')} />
        <Input label="Source" placeholder="e.g. referral, website" error={errors.source?.message} {...register('source')} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Status"
          options={STATUS_OPTIONS}
          error={errors.status?.message}
          hint={closed ? 'Closed leads: change status via the stage control on the detail page.' : undefined}
          disabled={closed}
          {...register('status')}
        />
        <Select label="Priority" options={PRIORITY_OPTIONS} error={errors.priority?.message} {...register('priority')} />
      </div>
      <Input
        label="Estimated value"
        type="number"
        step="0.01"
        min="0"
        error={errors.estimatedValue?.message}
        {...register('estimatedValue')}
      />
      <Textarea label="Notes" error={errors.notes?.message} {...register('notes')} />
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
