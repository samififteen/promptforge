import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CalendarDays } from 'lucide-react';
import { CATEGORY_COLORS } from '@/data/categories';
import { EmptyState } from '@/components/common/EmptyState';
import type { Activity, Category, Prompt } from '@/types';

const TOOLTIP_STYLE = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 4,
  fontSize: 11,
  color: 'hsl(var(--popover-foreground))',
  padding: '6px 8px',
} as const;

const AXIS_TICK = { fill: 'hsl(var(--muted-foreground))', fontSize: 10 } as const;

export function CategoryChart({ prompts }: { prompts: Prompt[] }) {
  const counts = new Map<Category, number>();
  prompts.forEach((prompt) => {
    counts.set(prompt.category, (counts.get(prompt.category) ?? 0) + 1);
  });

  const data = Array.from(counts.entries())
    .map(([name, count]) => ({ name, count, color: CATEGORY_COLORS[name] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  if (data.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No category data yet"
        description="Save a prompt and your category mix will appear here."
        compact
      />
    );
  }

  return (
    <div className="h-[228px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={104}
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
          />
          <Tooltip
            cursor={{ fill: 'hsl(var(--accent) / 0.4)' }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 500 }}
          />
          <Bar dataKey="count" name="Prompts" radius={[0, 2, 2, 0]} barSize={14}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} fillOpacity={0.9} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ActivityChart({ activity }: { activity: Activity[] }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });

  const data = days.map((date) => {
    const key = date.toISOString().slice(0, 10);
    return {
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      count: activity.filter((item) => item.createdAt.slice(0, 10) === key).length,
    };
  });

  const total = data.reduce((sum, day) => sum + day.count, 0);

  if (total === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="A quiet week"
        description="Your prompt activity over the last seven days will show up here."
        compact
      />
    );
  }

  return (
    <div className="h-[228px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.28} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="2 4" stroke="hsl(var(--border))" vertical={false} />
          <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} width={36} />
          <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: 'hsl(var(--foreground))' }} />
          <Area
            type="monotone"
            dataKey="count"
            name="Activity"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill="url(#activity-fill)"
            activeDot={{ r: 3, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
