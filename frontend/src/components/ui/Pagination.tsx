import { Button } from './Button';

interface PaginationProps {
  page: number; // 0-based
  totalPages: number;
  totalElements: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, totalElements, pageSize, onPageChange }: PaginationProps) {
  if (totalElements === 0) return null;

  const start = page * pageSize + 1;
  const end = Math.min(totalElements, (page + 1) * pageSize);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row"
    >
      <p className="text-sm text-ink-secondary">
        Showing <span className="font-medium text-ink-primary">{start}</span>–
        <span className="font-medium text-ink-primary">{end}</span> of{' '}
        <span className="font-medium text-ink-primary">{totalElements}</span>
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
          aria-label="Previous page"
        >
          Previous
        </Button>
        <span className="flex items-center px-2 text-sm text-ink-secondary">
          Page {page + 1} of {Math.max(totalPages, 1)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Next page"
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
