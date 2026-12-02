import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { contactSchema, type ContactFormValues } from '@/lib/validation';

interface ContactFormProps {
  defaultValues?: Partial<ContactFormValues>;
  onSubmit: (values: ContactFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
  lockLeadId?: number;
}

export function ContactForm({ defaultValues, onSubmit, onCancel, isSubmitting, submitLabel = 'Save contact', lockLeadId }: ContactFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      leadId: lockLeadId,
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="First name" required error={errors.firstName?.message} {...register('firstName')} />
        <Input label="Last name" required error={errors.lastName?.message} {...register('lastName')} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
        <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Job title" error={errors.jobTitle?.message} {...register('jobTitle')} />
        <Input label="Company" error={errors.company?.message} {...register('company')} />
      </div>
      {lockLeadId === undefined && (
        <Input label="Linked lead ID (optional)" type="number" error={errors.leadId?.message} {...register('leadId')} />
      )}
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
