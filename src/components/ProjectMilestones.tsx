import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EIGHT_WEEK_MVP_MILESTONES, ProjectMilestone } from '../data/rlvData';

interface ProjectMilestonesProps {
  projectTimeline: string;
  totalWeeks: number;
  milestones: ProjectMilestone[];
}

interface MilestoneTooltipPayloadItem {
  payload?: ProjectMilestone;
}

function MilestoneTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: MilestoneTooltipPayloadItem[];
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-xl bg-[#110F22] border border-white/20 px-3.5 py-2.5 shadow-xl max-w-[230px]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-white">{item.phase}</span>
        <span className="font-mono tabular-nums text-[11px] text-[#9C9EF2] shrink-0">
          {item.weekLabel}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-white/75">{item.focus}</p>
    </div>
  );
}

export function ProjectMilestones({
  projectTimeline,
  totalWeeks,
  milestones,
}: ProjectMilestonesProps) {
  const [viewMode, setViewMode] = useState<'project' | 'benchmark'>('project');

  const activeData = viewMode === 'project' ? milestones : EIGHT_WEEK_MVP_MILESTONES;
  const activeMaxWeeks = viewMode === 'project' ? totalWeeks : 8;

  const weekTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let w = 0; w <= activeMaxWeeks; w++) {
      ticks.push(w);
    }
    return ticks;
  }, [activeMaxWeeks]);

  return (
    <div className="mt-6 rounded-xl bg-white/5 border border-white/10 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-white/55">
            Project Milestones · {viewMode === 'project' ? projectTimeline : '8-Week Full MVP'}
          </div>
          <p className="mt-0.5 text-xs text-white/75">
            Weekly sprint cadence from blueprint to production launch
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Select milestone sprint view"
          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#110F22] border border-white/10 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'project'}
            onClick={() => setViewMode('project')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap ${
              viewMode === 'project'
                ? 'bg-white text-[#131126]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            This Sprint ({totalWeeks}w)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'benchmark'}
            onClick={() => setViewMode('benchmark')}
            className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap ${
              viewMode === 'benchmark'
                ? 'bg-white text-[#131126]'
                : 'text-white/70 hover:text-white'
            }`}
          >
            8-Wk MVP Model
          </button>
        </div>
      </div>

      <div className="w-full h-[185px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={activeData}
            layout="vertical"
            margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
            barCategoryGap="24%"
          >
            <CartesianGrid
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="3 3"
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, activeMaxWeeks]}
              ticks={weekTicks}
              tickFormatter={(val: number) => `W${val}`}
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.14)' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="phase"
              width={136}
              tick={{ fill: 'rgba(255,255,255,0.88)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              content={<MilestoneTooltip />}
            />
            <Bar dataKey="startOffset" stackId="sprint" fill="transparent" isAnimationActive={false} />
            <Bar
              dataKey="duration"
              stackId="sprint"
              radius={[6, 6, 6, 6]}
              barSize={16}
              isAnimationActive={true}
              animationDuration={450}
            >
              {activeData.map((entry) => (
                <Cell key={entry.phase} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        {activeData.map((item) => (
          <div key={item.phase} className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-mono tabular-nums text-white/85 truncate">
                {item.weekLabel}
              </span>
            </div>
            <div className="text-white/55 truncate mt-0.5">{item.phase.replace(/^\d+\.\s*/, '')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
