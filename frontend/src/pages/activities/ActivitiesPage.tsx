import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useActivities, useCreateActivity, useDeleteActivity } from '@/hooks/useActivities';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { Card, CardBody } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ActivityForm } from '@/components/forms/ActivityForm';
import { ActivityTypeBadge, Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime, fromDatetimeLocal } from '@/lib/utils';
import { ACTIVITY_TYPES, type ActivityResponse, type ActivityType } from '@/api/types';
import type { ActivityFormValues } from '@/lib/validation';

const PAGE_SIZE = 15;

export function ActivitiesPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(0);
  const [type, setType] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [deletingActivity, setDeletingActivity] = useState<ActivityResponse | null>(null);

  const { data, isLoading, isError, error } = useActivities({
    page,
    size: PAGE_SIZE,
    sort: 'activityDate,desc',
    type: (type || undefined) as ActivityType | undefined,
  });

  const createActivity = useCreateActivity();
  const deleteActivity = useDeleteActivity();

  async function handleCreate(values: ActivityFormValues) {
    try {
      await createActivity.mutateAsync({
        type: values.type as ActivityType,
        subject: values.subject,
        description: values.description ?? null,
        activityDate: fromDatetimeLocal(values.activityDate) ?? new Date().toISOString(),
        followUpDate: values.followUpDate ? fromDatetimeLocal(values.followUpDate) : null,
        completed: values.completed,
        leadId: values.leadId ?? null,
        contactId: values.contactId ?? null,
      });
      setCreateOpen(false);
      showToast({ variant: 'success', title: 'Activity logged' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not log activity', description: getErrorMessage(err) });
    }
  }

  async function handleDelete() {
    if (!deletingActivity) return;
    try {
      await deleteActivity.mutateAsync(deletingActivity.id);
      setDeletingActivity(null);
      showToast({ variant: 'success', title: 'Activity deleted' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not delete activity', description: getErrorMessage(err) });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-ink-primary">Activities</h1>
          <p className="mt-1 text-sm text-ink-secondary">Notes, calls, meetings, and follow-ups across your pipeline.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ Log activity</Button>
      </div>

      <Select
        placeholder="All types"
        value={type}
        onChange={(e) => {
          setType(e.target.value);
          setPage(0);
        }}
        options={ACTIVITY_TYPES.map((t) => ({ value: t, label: t === 'FOLLOW_UP' ? 'Follow-up' : t.charAt(0) + t.slice(1).toLowerCase() }))}
        className="sm:max-w-[200px]"
        aria-label="Filter by type"
      />

      {isLoading && <Spinner label="Loading activities" />}

      {isError && <EmptyState title="Could not load activities" description={getErrorMessage(error)} />}

      {data && data.content.length === 0 && (
        <EmptyState
          title="No activities found"
          description={type ? 'Try a different filter.' : 'Log your first activity to get started.'}
          action={!type ? <Button onClick={() => setCreateOpen(true)}>+ Log activity</Button> : undefined}
        />
      )}

      {data && data.content.length > 0 && (
        <Card>
          <CardBody className="p-0">
            <ul className="divide-y divide-gray-100">
              {data.content.map((activity) => (
                <li key={activity.id} className="flex items-start gap-4 px-5 py-4">
                  <ActivityTypeBadge type={activity.type} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink-primary">{activity.subject}</p>
                    {activity.description && (
                      <p className="mt-0.5 text-sm text-ink-secondary">{activity.description}</p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                      <span>{formatDateTime(activity.activityDate)}</span>
                      {activity.leadId && (
                        <Link to={`/leads/${activity.leadId}`} className="text-brand-600 hover:underline">
                          View lead
                        </Link>
                      )}
                      {activity.completed && (
                        <Badge className="border-green-200 bg-green-50 text-green-800" dotClassName="bg-status-good">
                          Completed
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-status-critical hover:bg-red-50"
                    onClick={() => setDeletingActivity(activity)}
                    aria-label={`Delete ${activity.subject}`}
                  >
                    Delete
                  </Button>
                </li>
              ))}
            </ul>
          </CardBody>
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={data.size} onPageChange={setPage} />
        </Card>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="Log activity">
        <ActivityForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} isSubmitting={createActivity.isPending} submitLabel="Log activity" />
      </Dialog>

      <ConfirmDialog
        open={!!deletingActivity}
        title="Delete activity"
        description={`Are you sure you want to delete "${deletingActivity?.subject}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleteActivity.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeletingActivity(null)}
      />
    </div>
  );
}
