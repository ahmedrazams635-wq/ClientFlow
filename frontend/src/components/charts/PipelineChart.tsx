import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PipelineStageCount } from '@/api/types';

const STAGE_LABEL: Record<string, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUALIFIED: 'Qualified',
  PROPOSAL: 'Proposal',
  WON: 'Won',
  LOST: 'Lost',
};

// Fixed categorical order, per the dataviz skill's slot ordering (never cycled / reassigned by rank).
const STAGE_COLOR: Record<string, string> = {
  NEW: '#257de0',
  CONTACTED: '#f47230',
  QUALIFIED: '#00b894',
  PROPOSAL: '#f2a600',
  WON: '#008a17',
  LOST: '#ec4647',
};

interface TooltipPayloadItem {
  payload: PipelineStageCount;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-popover">
      <p className="font-medium text-ink-primary">{STAGE_LABEL[item.status] ?? item.status}</p>
      <p className="text-ink-secondary">{item.count} lead{item.count === 1 ? '' : 's'}</p>
    </div>
  );
}

export function PipelineChart({ data }: { data: PipelineStageCount[] }) {
  const chartData = data.map((d) => ({ ...d, label: STAGE_LABEL[d.status] ?? d.status }));

  return (
    <div className="viz-root" style={{ ['--surface-1' as string]: '#ffffff' }}>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }} barCategoryGap="24%">
          <CartesianGrid vertical={false} stroke="#e7e7e7" />
          <XAxis
            dataKey="label"
            tick={{ fill: '#666666', fontSize: 12 }}
            axisLine={{ stroke: '#c2c2c2' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#666666', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37,125,224,0.06)' }} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={56}>
            {chartData.map((entry) => (
              <Cell key={entry.status} fill={STAGE_COLOR[entry.status] ?? '#257de0'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
        {chartData.map((entry) => (
          <li key={entry.status} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: STAGE_COLOR[entry.status] ?? '#257de0' }}
              aria-hidden="true"
            />
            {entry.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
