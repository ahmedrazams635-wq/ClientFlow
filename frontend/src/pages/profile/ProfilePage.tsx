import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useProfile, useUpdateProfile } from '@/hooks/useProfile';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/errors';
import { profileSchema, type ProfileFormValues } from '@/lib/validation';
import { formatDate, initials } from '@/lib/utils';

export function ProfilePage() {
  const { data: profile, isLoading, isError, error } = useProfile();
  const updateProfile = useUpdateProfile();
  const { showToast } = useToast();
  const { setUser } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: profile ? { fullName: profile.fullName } : undefined,
  });

  useEffect(() => {
    if (profile) reset({ fullName: profile.fullName });
  }, [profile, reset]);

  async function onSubmit(values: ProfileFormValues) {
    try {
      const updated = await updateProfile.mutateAsync(values);
      setUser({ id: updated.id, fullName: updated.fullName, email: updated.email, role: updated.role });
      showToast({ variant: 'success', title: 'Profile updated' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not update profile', description: getErrorMessage(err) });
    }
  }

  if (isLoading) return <Spinner label="Loading profile" />;
  if (isError || !profile) {
    return <EmptyState title="Could not load your profile" description={getErrorMessage(error)} />;
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-primary">Profile</h1>
        <p className="mt-1 text-sm text-ink-secondary">Manage your account details.</p>
      </div>

      <Card>
        <CardBody className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-lg font-semibold text-white">
            {initials(profile.fullName)}
          </span>
          <div>
            <p className="text-base font-semibold text-ink-primary">{profile.fullName}</p>
            <p className="text-sm text-ink-secondary">{profile.email}</p>
            <p className="mt-1 text-xs text-ink-secondary">Member since {formatDate(profile.createdAt)}</p>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink-primary">Edit profile</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <Input label="Email" value={profile.email} disabled hint="Your email address cannot be changed here." />
            <Input label="Full name" required error={errors.fullName?.message} {...register('fullName')} />
            <div className="flex justify-end">
              <Button type="submit" isLoading={updateProfile.isPending} disabled={!isDirty}>
                Save changes
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
