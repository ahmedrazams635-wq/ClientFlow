import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLeads, useCreateLead, useDeleteLead, useUpdateLead } from '@/hooks/useLeads';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Table, type Column } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LeadForm } from '@/components/forms/LeadForm';
import { LeadStatusBadge, PriorityBadge } from '@/components/ui/Badge';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import { formatCurrency, formatDate } from '@/lib/utils';
import { LEAD_PRIORITIES, LEAD_STATUSES } from '@/api/types';
import type { LeadResponse } from '@/api/types';
import type { LeadFormValues } from '@/lib/validation';

const PAGE_SIZE = 10;

export function LeadsListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const debouncedSearch = useDebouncedValue(search);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadResponse | null>(null);
  const [deletingLead, setDeletingLead] = useState<LeadResponse | null>(null);

  const { data, isLoading, isError, error } = useLeads({
    page,
    size: PAGE_SIZE,
    sort: 'createdAt,desc',
    search: debouncedSearch || undefined,
    status: (status || undefined) as LeadResponse['status'] | undefined,
    priority: (priority || undefined) as LeadResponse['priority'] | undefined,
  });

  const createLead = useCreateLead();
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();

  async function handleCreate(values: LeadFormValues) {
    try {
      await createLead.mutateAsync({
        name: values.name,
        email: values.email ?? null,
        phone: values.phone ?? null,
        company: values.company ?? null,
        source: values.source ?? null,
        status: values.status as LeadResponse['status'],
        priority: values.priority as LeadResponse['priority'],
        estimatedValue: values.estimatedValue ?? null,
        notes: values.notes ?? null,
      });
      setCreateOpen(false);
      showToast({ variant: 'success', title: 'Lead created' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not create lead', description: getErrorMessage(err) });
    }
  }

  async function handleUpdate(values: LeadFormValues) {
    if (!editingLead) return;
    try {
      await updateLead.mutateAsync({
        id: editingLead.id,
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
      setEditingLead(null);
      showToast({ variant: 'success', title: 'Lead updated' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not update lead', description: getErrorMessage(err) });
    }
  }

  async function handleDelete() {
    if (!deletingLead) return;
    try {
      await deleteLead.mutateAsync(deletingLead.id);
      setDeletingLead(null);
      showToast({ variant: 'success', title: 'Lead deleted' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not delete lead', description: getErrorMessage(err) });
    }
  }

  const columns: Column<LeadResponse>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (lead) => (
        <div>
          <p className="font-medium text-ink-primary">{lead.name}</p>
          {lead.company && <p className="text-xs text-ink-secondary">{lead.company}</p>}
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (lead) => lead.email ?? '—' },
    { key: 'status', header: 'Status', render: (lead) => <LeadStatusBadge status={lead.status} /> },
    { key: 'priority', header: 'Priority', render: (lead) => <PriorityBadge priority={lead.priority} /> },
    { key: 'value', header: 'Est. value', render: (lead) => formatCurrency(lead.estimatedValue) },
    { key: 'created', header: 'Created', render: (lead) => formatDate(lead.createdAt) },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-0',
      render: (lead) => (
        <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditingLead(lead)}
            aria-label={`Edit ${lead.name}`}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-status-critical hover:bg-red-50"
            onClick={() => setDeletingLead(lead)}
            aria-label={`Delete ${lead.name}`}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-ink-primary">Leads</h1>
          <p className="mt-1 text-sm text-ink-secondary">Track and manage your sales pipeline.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ New lead</Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Search by name, email, or company"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="sm:max-w-xs"
          aria-label="Search leads"
        />
        <Select
          placeholder="All statuses"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          options={LEAD_STATUSES.map((s) => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() }))}
          className="sm:max-w-[180px]"
          aria-label="Filter by status"
        />
        <Select
          placeholder="All priorities"
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(0);
          }}
          options={LEAD_PRIORITIES.map((p) => ({ value: p, label: p.charAt(0) + p.slice(1).toLowerCase() }))}
          className="sm:max-w-[180px]"
          aria-label="Filter by priority"
        />
      </div>

      {isLoading && <Spinner label="Loading leads" />}

      {isError && (
        <EmptyState title="Could not load leads" description={getErrorMessage(error)} />
      )}

      {data && data.content.length === 0 && (
        <EmptyState
          title="No leads found"
          description={search || status || priority ? 'Try adjusting your filters.' : 'Create your first lead to get started.'}
          action={
            !search && !status && !priority ? (
              <Button onClick={() => setCreateOpen(true)}>+ New lead</Button>
            ) : undefined
          }
        />
      )}

      {data && data.content.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-white">
          <Table
            columns={columns}
            rows={data.content}
            rowKey={(lead) => lead.id}
            onRowClick={(lead) => navigate(`/leads/${lead.id}`)}
            caption="Leads"
          />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            pageSize={data.size}
            onPageChange={setPage}
          />
        </div>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="New lead">
        <LeadForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} isSubmitting={createLead.isPending} submitLabel="Create lead" />
      </Dialog>

      <Dialog open={!!editingLead} onClose={() => setEditingLead(null)} title="Edit lead">
        {editingLead && (
          <LeadForm
            defaultValues={{
              name: editingLead.name,
              email: editingLead.email ?? undefined,
              phone: editingLead.phone ?? undefined,
              company: editingLead.company ?? undefined,
              source: editingLead.source ?? undefined,
              status: editingLead.status,
              priority: editingLead.priority,
              estimatedValue: editingLead.estimatedValue ?? undefined,
              notes: editingLead.notes ?? undefined,
            }}
            isExistingLead={editingLead}
            onSubmit={handleUpdate}
            onCancel={() => setEditingLead(null)}
            isSubmitting={updateLead.isPending}
            submitLabel="Save changes"
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={!!deletingLead}
        title="Delete lead"
        description={`Are you sure you want to delete "${deletingLead?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleteLead.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeletingLead(null)}
      />
    </div>
  );
}
