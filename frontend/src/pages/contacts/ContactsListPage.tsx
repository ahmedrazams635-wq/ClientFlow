import { useState } from 'react';
import { useContacts, useCreateContact, useDeleteContact, useUpdateContact } from '@/hooks/useContacts';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, type Column } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ContactForm } from '@/components/forms/ContactForm';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/errors';
import type { ContactResponse } from '@/api/types';
import type { ContactFormValues } from '@/lib/validation';
import { Link } from 'react-router-dom';

const PAGE_SIZE = 10;

export function ContactsListPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactResponse | null>(null);
  const [deletingContact, setDeletingContact] = useState<ContactResponse | null>(null);

  const { data, isLoading, isError, error } = useContacts({
    page,
    size: PAGE_SIZE,
    sort: 'createdAt,desc',
    search: debouncedSearch || undefined,
  });

  const createContact = useCreateContact();
  const updateContact = useUpdateContact();
  const deleteContact = useDeleteContact();

  async function handleCreate(values: ContactFormValues) {
    try {
      await createContact.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email ?? null,
        phone: values.phone ?? null,
        jobTitle: values.jobTitle ?? null,
        company: values.company ?? null,
        leadId: values.leadId ?? null,
        notes: values.notes ?? null,
      });
      setCreateOpen(false);
      showToast({ variant: 'success', title: 'Contact created' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not create contact', description: getErrorMessage(err) });
    }
  }

  async function handleUpdate(values: ContactFormValues) {
    if (!editingContact) return;
    try {
      await updateContact.mutateAsync({
        id: editingContact.id,
        body: {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email ?? null,
          phone: values.phone ?? null,
          jobTitle: values.jobTitle ?? null,
          company: values.company ?? null,
          leadId: values.leadId ?? null,
          notes: values.notes ?? null,
        },
      });
      setEditingContact(null);
      showToast({ variant: 'success', title: 'Contact updated' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not update contact', description: getErrorMessage(err) });
    }
  }

  async function handleDelete() {
    if (!deletingContact) return;
    try {
      await deleteContact.mutateAsync(deletingContact.id);
      setDeletingContact(null);
      showToast({ variant: 'success', title: 'Contact deleted' });
    } catch (err) {
      showToast({ variant: 'error', title: 'Could not delete contact', description: getErrorMessage(err) });
    }
  }

  const columns: Column<ContactResponse>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (c) => (
        <div>
          <p className="font-medium text-ink-primary">
            {c.firstName} {c.lastName}
          </p>
          {c.jobTitle && <p className="text-xs text-ink-secondary">{c.jobTitle}</p>}
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (c) => c.email ?? '—' },
    { key: 'phone', header: 'Phone', render: (c) => c.phone ?? '—' },
    { key: 'company', header: 'Company', render: (c) => c.company ?? '—' },
    {
      key: 'lead',
      header: 'Linked lead',
      render: (c) =>
        c.leadId ? (
          <Link to={`/leads/${c.leadId}`} className="text-brand-600 hover:underline">
            View lead
          </Link>
        ) : (
          '—'
        ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-0',
      render: (c) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setEditingContact(c)} aria-label={`Edit ${c.firstName} ${c.lastName}`}>
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-status-critical hover:bg-red-50"
            onClick={() => setDeletingContact(c)}
            aria-label={`Delete ${c.firstName} ${c.lastName}`}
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
          <h1 className="text-2xl font-semibold text-ink-primary">Contacts</h1>
          <p className="mt-1 text-sm text-ink-secondary">People associated with your leads and customers.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ New contact</Button>
      </div>

      <Input
        placeholder="Search by name, email, or company"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
        className="sm:max-w-xs"
        aria-label="Search contacts"
      />

      {isLoading && <Spinner label="Loading contacts" />}

      {isError && <EmptyState title="Could not load contacts" description={getErrorMessage(error)} />}

      {data && data.content.length === 0 && (
        <EmptyState
          title="No contacts found"
          description={search ? 'Try a different search.' : 'Create your first contact to get started.'}
          action={!search ? <Button onClick={() => setCreateOpen(true)}>+ New contact</Button> : undefined}
        />
      )}

      {data && data.content.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-white">
          <Table columns={columns} rows={data.content} rowKey={(c) => c.id} caption="Contacts" />
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={data.size} onPageChange={setPage} />
        </div>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="New contact">
        <ContactForm onSubmit={handleCreate} onCancel={() => setCreateOpen(false)} isSubmitting={createContact.isPending} submitLabel="Create contact" />
      </Dialog>

      <Dialog open={!!editingContact} onClose={() => setEditingContact(null)} title="Edit contact">
        {editingContact && (
          <ContactForm
            defaultValues={{
              firstName: editingContact.firstName,
              lastName: editingContact.lastName,
              email: editingContact.email ?? undefined,
              phone: editingContact.phone ?? undefined,
              jobTitle: editingContact.jobTitle ?? undefined,
              company: editingContact.company ?? undefined,
              leadId: editingContact.leadId ?? undefined,
              notes: editingContact.notes ?? undefined,
            }}
            onSubmit={handleUpdate}
            onCancel={() => setEditingContact(null)}
            isSubmitting={updateContact.isPending}
            submitLabel="Save changes"
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={!!deletingContact}
        title="Delete contact"
        description={`Are you sure you want to delete "${deletingContact?.firstName} ${deletingContact?.lastName}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleteContact.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeletingContact(null)}
      />
    </div>
  );
}
