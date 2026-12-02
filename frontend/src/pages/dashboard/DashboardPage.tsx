import { Link } from 'react-router-dom';
import { useDashboardSummary } from '@/hooks/useDashboard';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PipelineChart } from '@/components/charts/PipelineChart';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActivityTypeBadge } from '@/components/ui/Badge';
import { formatDateTime } from '@/lib/utils';
import { getErrorMessage } from '@/lib/errors';

export function DashboardPage() {
  const { data, isLoading, isError, error } = useDashboardSummary();

  if (isLoading) return <Spinner label="Loading dashboard" />;

  if (isError || !data) {
    return (
      <EmptyState
        title="Could not load the dashboard"
        description={getErrorMessage(error)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-secondary">An overview of your pipeline and recent activity.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total leads"
          value={data.totalLeads}
          sublabel={`${data.newLeadsLast30Days} new in the last 30 days`}
          accentClassName="bg-brand-50 text-brand-600"
          icon={<FunnelIcon />}
        />
        <KpiCard
          label="Total customers"
          value={data.totalCustomers}
          accentClassName="bg-teal-50 text-teal-600"
          icon={<UsersIcon />}
        />
        <KpiCard
          label="Conversion rate"
          value={`${data.conversionRatePercent}%`}
          sublabel="Won leads / total leads"
          accentClassName="bg-green-50 text-status-good"
          icon={<TrendIcon />}
        />
        <KpiCard
          label="New leads (30d)"
          value={data.newLeadsLast30Days}
          accentClassName="bg-amber-50 text-amber-600"
          icon={<SparkleIcon />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-base font-semibold text-ink-primary">Pipeline distribution</h2>
            <p className="text-sm text-ink-secondary">Leads by stage across your entire pipeline.</p>
          </CardHeader>
          <CardBody>
            <PipelineChart data={data.pipelineDistribution} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-primary">Recent activity</h2>
              <p className="text-sm text-ink-secondary">Your 10 most recent actions.</p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            {data.recentActivities.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No activity yet"
                  description="Log a call, meeting, or note to see it here."
                  action={
                    <Link to="/activities" className="text-sm font-medium text-brand-600 hover:underline">
                      Log an activity
                    </Link>
                  }
                />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {data.recentActivities.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-3 px-5 py-3">
                    <ActivityTypeBadge type={activity.type} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-primary">{activity.subject}</p>
                      <p className="text-xs text-ink-secondary">{formatDateTime(activity.activityDate)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function FunnelIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h16l-6 8v6l-4 2v-8z" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
      <circle cx="9" cy="8" r="3" />
      <path strokeLinecap="round" d="M2.5 19c1.2-3.2 3.6-4.8 6.5-4.8s5.3 1.6 6.5 4.8" />
      <circle cx="17" cy="8" r="2.5" />
      <path strokeLinecap="round" d="M15.5 14.5c2.4.3 4 1.8 5 4.5" />
    </svg>
  );
}

function TrendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7h6v6" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </svg>
  );
}
