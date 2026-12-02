import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-plane px-4 text-center">
      <p className="text-6xl font-bold text-brand-500">404</p>
      <h1 className="text-xl font-semibold text-ink-primary">Page not found</h1>
      <p className="max-w-sm text-sm text-ink-secondary">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link to="/">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  );
}
