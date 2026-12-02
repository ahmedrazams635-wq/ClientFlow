import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLead, useUpdateLead, useUpdateLeadStatus, useDeleteLead } from '@/hooks/useLeads';
import { useContacts, useCreateContact } from '@/hooks/useContacts';
import { useActivities, useCreateActivity } from '@/hooks/useActivities';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LeadForm } from '@/components/forms/LeadForm';
import { ContactForm } from '@/components/forms/ContactForm';
import { ActivityForm } from '@/components/forms/ActivityForm';
import { Badge, LeadStatusBadge, PriorityBadge, ActivityTypeBadge } from '@/components/ui/Badge';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { cn, formatCurrency, formatDate, formatDateTime, fromDatetimeLocal } from '@/lib/utils';
import { CLOSED_LEAD_STATUSES, LEAD_STATUSES, type ActivityType, type LeadResponse, type LeadStatus } from '@/api/types';
import type { LeadFormValues, ContactFormValues, ActivityFormValues } from '@/lib/validation';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const leadId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: lead, isLoading, isError, error } = useLead(leadId);
  const { data: contactsPage } = useContacts({ leadId, size: 50 });
  const { data: activitiesPage } = useActivities({ leadId, size: 50, sort: 'activityDate,desc' });

  const updateLead = useUpdateLead();
  const updateStatus = useUpdateLeadStatus();
  const deleteLead = useDeleteLead();
  const createContact = useCreateContact();
  const createActivity = useCreateActivity();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [activityDialogOpen, setActivityDialogOpen] = useState(false);

  if (isLoading) return <Spinner label="Loading lead" />;

  if (isError || !lead) {
    return <EmptyState title="Lead not found" description={getErrorMessage(error, 'This lead may have been deleted.')} />;
  }

  const closed = CLOSED_LEAD_STATUSES.includes(lead.status);

  async function handleStageChange(status: LeadStatus) {
    if (status === lead!.status) return;
    try {
      await updateStatus.mutateAsync({ id: lead!.id, body: { status } });
      showToast({ variant: 'success', title: `Stage updated to ${status}` });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not change stage', description: getErrorMessage(err) });
    }
  }

  async function handleEdit(values: LeadFormValues) {
    try {
      await updateLead.mutateAsync({
        id: lead!.id,
        body: {
          name: values.name,
          email: values.email ?? null,
          phone: values.phone ?? null,
          company: values.company ?? null,
          source: values.source ?? null,
          status: values.status as LeadResponse['status'],
          priority: values.priority as LeadResponse['priority'],
          estimatedValue: values.estimatedValue ?? null,
          notes: values.notes ?? null,
        },
      });
      setEditOpen(false);
      showToast({ variant: 'success', title: 'Lead updated' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not update lead', description: getErrorMessage(err) });
    }
  }

  async function handleDelete() {
    try {
      await deleteLead.mutateAsync(lead!.id);
      showToast({ variant: 'success', title: 'Lead deleted' });
      navigate('/leads', { replace: true });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not delete lead', description: getErrorMessage(err) });
    }
  }

  async function handleAddContact(values: ContactFormValues) {
    try {
      await createContact.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email ?? null,
        phone: values.phone ?? null,
        jobTitle: values.jobTitle ?? null,
        company: values.company ?? null,
        leadId: lead!.id,
        notes: values.notes ?? null,
      });
      setContactDialogOpen(false);
      showToast({ variant: 'success', title: 'Contact added' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not add contact', description: getErrorMessage(err) });
    }
  }

  async function handleAddActivity(values: ActivityFormValues) {
    try {
      await createActivity.mutateAsync({
        type: values.type as ActivityType,
        subject: values.subject,
        description: values.description ?? null,
        activityDate: fromDatetimeLocal(values.activityDate) ?? new Date().toISOString(),
        followUpDate: values.followUpDate ? fromDatetimeLocal(values.followUpDate) : null,
        completed: values.completed,
        leadId: lead!.id,
        contactId: values.contactId ?? null,
      });
      setActivityDialogOpen(false);
      showToast({ variant: 'success', title: 'Activity logged' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not log activity', description: getErrorMessage(err) });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link to="/leads" className="text-sm font-medium text-brand-600 hover:underline">
            ← Back to leads
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-ink-primary">{lead.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <LeadStatusBadge status={lead.status} />
            <PriorityBadge priority={lead.priority} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink-primary">Pipeline stage</h2>
        </CardHeader>
        <CardBody>
          {closed ? (
            <p className="text-sm text-ink-secondary">
              This lead is closed ({lead.status === 'WON' ? 'won' : 'lost'}) and its stage can no longer change.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {LEAD_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleStageChange(status)}
                  disabled={updateStatus.isPending}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60',
                    status === lead.status
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-gray-300 bg-white text-ink-primary hover:bg-gray-50',
                  )}
                  aria-pressed={status === lead.status}
                >
                  {status.charAt(0) + status.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-ink-primary">Lead details</h2>
          </CardHeader>
          <CardBody>
            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <Field label="Email" value={lead.email ?? '—'} />
              <Field label="Phone" value={lead.phone ?? '—'} />
              <Field label="Company" value={lead.company ?? '—'} />
              <Field label="Source" value={lead.source ?? '—'} />
              <Field label="Estimated value" value={formatCurrency(lead.estimatedValue)} />
              <Field label="Created" value={formatDate(lead.createdAt)} />
            </dl>
            {lead.notes && (
              <div className="mt-4 border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Notes</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink-primary">{lead.notes}</p>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-primary">Linked contacts</h2>
            <Button variant="secondary" size="sm" onClick={() => setContactDialogOpen(true)}>
              + Add contact
            </Button>
          </CardHeader>
          <CardBody className="p-0">
            {!contactsPage || contactsPage.content.length === 0 ? (
              <div className="p-5">
                <EmptyState title="No linked contacts" description="Add a contact to associate them with this lead." />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {contactsPage.content.map((contact) => (
                  <li key={contact.id} className="px-5 py-3">
                    <p className="text-sm font-medium text-ink-primary">
                      {contact.firstName} {contact.lastName}
                    </p>
                    <p className="text-xs text-ink-secondary">{contact.email ?? contact.phone ?? '—'}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink-primary">Activity history</h2>
          <Button variant="secondary" size="sm" onClick={() => setActivityDialogOpen(true)}>
            + Log activity
          </Button>
        </CardHeader>
        <CardBody className="p-0">
          {!activitiesPage || activitiesPage.content.length === 0 ? (
            <div className="p-5">
              <EmptyState title="No activity yet" description="Log a call, meeting, or note for this lead." />
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {activitiesPage.content.map((activity) => (
                <li key={activity.id} className="flex items-start gap-3 px-5 py-3">
                  <ActivityTypeBadge type={activity.type} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink-primary">{activity.subject}</p>
                    {activity.description && (
                      <p className="mt-0.5 text-sm text-ink-secondary">{activity.description}</p>
                    )}
                    <p className="mt-1 text-xs text-ink-secondary">{formatDateTime(activity.activityDate)}</p>
                  </div>
                  {activity.completed && (
                    <Badge className="border-green-200 bg-green-50 text-green-800" dotClassName="bg-status-good">
                      Completed
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} title="Edit lead">
        <LeadForm
          defaultValues={{
            name: lead.name,
            email: lead.email ?? undefined,
            phone: lead.phone ?? undefined,
            company: lead.company ?? undefined,
            source: lead.source ?? undefined,
            status: lead.status,
            priority: lead.priority,
            estimatedValue: lead.estimatedValue ?? undefined,
            notes: lead.notes ?? undefined,
          }}
          isExistingLead={lead}
          onSubmit={handleEdit}
          onCancel={() => setEditOpen(false)}
          isSubmitting={updateLead.isPending}
          submitLabel="Save changes"
        />
      </Dialog>

      <Dialog open={contactDialogOpen} onClose={() => setContactDialogOpen(false)} title="Add contact">
        <ContactForm
          lockLeadId={lead.id}
          onSubmit={handleAddContact}
          onCancel={() => setContactDialogOpen(false)}
          isSubmitting={createContact.isPending}
          submitLabel="Add contact"
        />
      </Dialog>

      <Dialog open={activityDialogOpen} onClose={() => setActivityDialogOpen(false)} title="Log activity">
        <ActivityForm
          lockLeadId={lead.id}
          onSubmit={handleAddActivity}
          onCancel={() => setActivityDialogOpen(false)}
          isSubmitting={createActivity.isPending}
          submitLabel="Log activity"
        />
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete lead"
        description={`Are you sure you want to delete "${lead.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleteLead.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink-primary">{value}</dd>
    </div>
  );
}
