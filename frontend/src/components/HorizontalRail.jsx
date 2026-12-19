import { useState } from 'react';
import { 
  Moon, 
  Heart, 
  Flame, 
  Droplets, 
  TrendingUp, 
  Bot, 
  Watch, 
  FileText, 
  Clock, 
  ArrowRight 
} from 'lucide-react';

export default function HorizontalRail({ onOpenAuth }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const panels = [
    {
      id: 'sleep',
      step: '01',
      tag: 'Sleep patterns',
      title: 'Sleep Intelligence',
      description:
        'An illustrative sleep view with sample stage summaries and timing context.',
      icon: Moon,
      color: 'from-indigo-500 to-blue-500',
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
      mockup: (
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Sleep Score</span>
              <div className="text-3xl font-extrabold text-white">91 <span className="text-sm font-normal text-slate-400">/ 100</span></div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Duration</span>
              <div className="text-lg font-bold text-indigo-400">7h 52m</div>
            </div>
          </div>

          {/* Hypnogram Stage Bars */}
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
              <span>Sleep Stages</span>
              <span className="text-indigo-400">Efficiency: 94%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden flex gap-0.5 p-0.5">
              <div className="bg-indigo-600 h-full rounded-l-full w-[24%]" title="Deep 24%" />
              <div className="bg-cyan-400 h-full w-[28%]" title="REM 28%" />
              <div className="bg-blue-400 h-full w-[42%]" title="Light 42%" />
              <div className="bg-amber-400 h-full rounded-r-full w-[6%]" title="Awake 6%" />
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px] text-slate-400 mt-2 text-center">
              <div><span className="block font-bold text-indigo-400">1h 53m</span> Deep (24%)</div>
              <div><span className="block font-bold text-cyan-400">2h 12m</span> REM (28%)</div>
              <div><span className="block font-bold text-blue-400">3h 18m</span> Light (42%)</div>
              <div><span className="block font-bold text-amber-400">29m</span> Awake (6%)</div>
            </div>
          </div>

          {/* Circadian Window */}
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span className="text-slate-300">Circadian Window Alignment</span>
            </div>
            <span className="font-semibold text-emerald-400">98% In-Phase</span>
          </div>
        </div>
      ),
    },
    {
      id: 'recovery',
      step: '02',
      tag: 'Rest and recovery',
      title: 'Recovery & Daily Readiness',
      description:
        'A sample readiness card that places recovery and resting heart rate side by side.',
      icon: Heart,
      color: 'from-blue-500 to-blue-500',
      badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      mockup: (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Readiness State</span>
              <div className="text-3xl font-extrabold text-emerald-400">94% <span className="text-xs text-white font-medium bg-emerald-500/20 px-2 py-0.5 rounded-full ml-1">PRIME</span></div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Resting HR</span>
              <div className="text-lg font-bold text-white">48 bpm <span className="text-xs text-emerald-400">(-3)</span></div>
            </div>
          </div>

          {/* ANS Balance Meter */}
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5">
              <span>Autonomic Balance</span>
              <span className="text-emerald-400 font-medium">Parasympathetic Dominant</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden flex">
              <div className="bg-gradient-to-r from-blue-500 to-blue-500 h-full w-[76%]" />
              <div className="bg-slate-700 h-full w-[24%]" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Rest & Repair: 76%</span>
              <span>Sympathetic Tone: 24%</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center justify-between text-xs">
            <span className="text-slate-300">Baseline HRV (rMSSD)</span>
            <span className="font-bold text-white font-mono">88 ms <span className="text-emerald-400 text-[11px]">(+14% vs avg)</span></span>
          </div>
        </div>
      ),
    },
    {
      id: 'strain',
      step: '03',
      tag: 'Activity and effort',
      title: 'Activity & Dynamic Strain',
      description:
        'Explore sample activity values and a mock training context in one screen.',
      icon: Flame,
      color: 'from-blue-500 to-blue-500',
      badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      mockup: (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Daily Strain</span>
              <div className="text-3xl font-extrabold text-white">15.2 <span className="text-sm font-normal text-slate-400">/ 21.0</span></div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Active Output</span>
              <div className="text-lg font-bold text-amber-400">2,420 kcal</div>
            </div>
          </div>

          {/* Heart Rate Zones Distribution */}
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1.5">
              <span>Zone Minutes Distribution</span>
              <span className="text-slate-400">Target: 14.0 - 16.5</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <span className="text-[10px] text-blue-400 block font-semibold">Zone 2</span>
                <span className="text-sm font-bold text-white">45m</span>
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-[10px] text-emerald-400 block font-semibold">Zone 3</span>
                <span className="text-sm font-bold text-white">22m</span>
              </div>
              <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] text-amber-400 block font-semibold">Zone 4</span>
                <span className="text-sm font-bold text-white">14m</span>
              </div>
              <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                <span className="text-[10px] text-red-400 block font-semibold">Zone 5</span>
                <span className="text-sm font-bold text-white">8m</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center justify-between text-xs">
            <span className="text-slate-300">Remaining Day Strain Budget</span>
            <span className="font-semibold text-emerald-400">1.8 Score Remaining</span>
          </div>
        </div>
      ),
    },
    {
      id: 'nutrition',
      step: '04',
      tag: 'Food and hydration',
      title: 'Nutrition & Hydration',
      description:
        'A product mockup for nutrition and hydration notes; it does not measure glucose or fluid loss.',
      icon: Droplets,
      color: 'from-cyan-500 to-blue-500',
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      mockup: (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Glycemic Stability</span>
              <div className="text-3xl font-extrabold text-cyan-400">92 <span className="text-sm font-normal text-white">mg/dL</span></div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Hydration</span>
              <div className="text-lg font-bold text-white">2.8L <span className="text-xs text-slate-400">/ 3.2L</span></div>
            </div>
          </div>

          {/* Continuous Glucose Curve (SVG) */}
          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>CGM Glucose Curve (Last 6 Hours)</span>
              <span className="text-emerald-400 text-[10px] font-semibold">● In Target 98%</span>
            </div>
            <svg className="w-full h-14" viewBox="0 0 280 60" fill="none">
              <path
                d="M 0 35 Q 40 28 80 32 T 140 18 T 200 30 T 280 24"
                stroke="var(--brand-primary)"
                strokeWidth="2.5"
                fill="none"
              />
              <path
                d="M 0 35 Q 40 28 80 32 T 140 18 T 200 30 T 280 24 L 280 60 L 0 60 Z"
                fill="url(#cgmGrad)"
                opacity="0.2"
              />
              <defs>
                <linearGradient id="cgmGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="var(--brand-primary)" />
                  <stop offset="1" stopColor="var(--brand-primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5">
              <span className="text-slate-400 text-[10px] block">Protein</span>
              <span className="font-bold text-white">145g / 150g</span>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5">
              <span className="text-slate-400 text-[10px] block">Complex Carbs</span>
              <span className="font-bold text-white">210g</span>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5">
              <span className="text-slate-400 text-[10px] block">Healthy Fats</span>
              <span className="font-bold text-white">62g</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'biomarkers',
      step: '05',
      tag: 'Health reports',
      title: 'Biomarkers & Health Reports',
      description:
        'Illustrative biomarker values show how units and reference context could be displayed. No lab files are processed or interpreted.',
      icon: FileText,
      color: 'from-blue-600 to-indigo-600',
      badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      mockup: (
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Clinical Panel</span>
              <div className="text-xl font-bold text-white">Comprehensive Metabolic + Lipids</div>
            </div>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              OPTIMAL TIERS
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
              <div>
                <span className="font-bold text-white block">ApoB (Atherogenic Lipids)</span>
                <span className="text-[10px] text-slate-400">Target: &lt;80 mg/dL</span>
              </div>
              <span className="font-mono font-bold text-emerald-400 text-sm">74 mg/dL</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
              <div>
                <span className="font-bold text-white block">hs-CRP (Inflammation)</span>
                <span className="text-[10px] text-slate-400">Target: &lt;0.5 mg/L</span>
              </div>
              <span className="font-mono font-bold text-emerald-400 text-sm">0.38 mg/L</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
              <div>
                <span className="font-bold text-white block">VO2 Max (Cardio Fitness)</span>
                <span className="text-[10px] text-slate-400">Top 5% for demographic</span>
              </div>
              <span className="font-mono font-bold text-cyan-400 text-sm">51.4 mL/kg/min</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'longevity',
      step: '06',
      tag: 'Long-term trends',
      title: 'Biological Age & Long-Term Trends',
      description:
        'A sample trend layout for exploring health values over time; no biological age estimate is made.',
      icon: TrendingUp,
      color: 'from-violet-500 to-purple-600',
      badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      mockup: (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Biological Age</span>
              <div className="text-3xl font-extrabold text-purple-400">28.6 <span className="text-sm font-normal text-slate-400">Yrs</span></div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Chronological</span>
              <div className="text-lg font-bold text-white">34.0 Yrs <span className="text-xs text-emerald-400 block font-semibold">-5.4 Yrs Younger</span></div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-purple-950/20 border border-purple-500/20">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-semibold text-white">Pace of Aging</span>
              <span className="font-bold text-emerald-400 font-mono">0.81 yr / yr</span>
            </div>
            <p className="text-[11px] text-slate-400">9.7 months of biological aging per chronological year.</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5">
              <span className="text-slate-400 text-[10px] block">Cardiovascular Resilience</span>
              <span className="font-bold text-white">96% Optimal</span>
            </div>
            <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5">
              <span className="text-slate-400 text-[10px] block">Metabolic Resilience</span>
              <span className="font-bold text-white">92% Optimal</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'coach',
      step: '07',
      tag: 'Coach preview',
      title: 'AI Fitness & Health Coach',
      description:
        'A scripted coach conversation preview with example wellness prompts, not personalized guidance.',
      icon: Bot,
      color: 'from-blue-500 to-cyan-500',
      badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      mockup: (
        <div className="space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-bold text-white">FitnessAI Coach Preview</span>
            <span className="text-xs font-mono text-slate-400 ml-auto">DEMO</span>
          </div>

          {/* Chat Bubbles */}
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-2xl rounded-tl-sm bg-blue-600/20 border border-blue-500/30 text-slate-200">
              <span className="text-[10px] font-bold text-blue-400 block mb-1">FITNESS COACH</span>
              "Recovery is strong. Today's plan prioritizes an easy aerobic session."
            </div>

            <div className="p-2.5 rounded-2xl rounded-tr-sm bg-white/[0.05] border border-white/10 text-slate-300 ml-6 text-right">
              "Can I add 30m easy swimming this afternoon?"
            </div>

            <div className="p-2.5 rounded-2xl rounded-tl-sm bg-blue-600/20 border border-blue-500/30 text-slate-200">
              <span className="text-[10px] font-bold text-blue-400 block mb-1">FITNESS COACH</span>
              "Add 30 minutes of easy movement while staying in Zone 1."
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'wearables',
      step: '08',
      tag: 'Device preview',
      title: 'Wearable & Device Connections',
      description:
        'A visual preview of device categories; no live connection or data synchronization is available here.',
      icon: Watch,
      color: 'from-cyan-500 to-blue-500',
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      mockup: (
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-xs font-bold text-white">Synchronized Ecosystem</span>
            <span className="text-[10px] text-emerald-400 font-mono">1.2s LATENCY</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { name: 'Apple HealthKit', status: 'All metrics' },
              { name: 'Whoop 4.0', status: 'Strain & recovery' },
              { name: 'Oura Ring', status: 'Sleep & temperature' },
              { name: 'Dexcom G7', status: 'Realtime glucose' },
              { name: 'Withings', status: 'Impedance & ECG' },
              { name: 'Eight Sleep', status: 'Dynamic temperature' },
            ].map((device) => (
              <div
                key={device.name}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between"
              >
                <div>
                  <span className="font-semibold text-white block text-[11px]">{device.name}</span>
                  <span className="text-[9px] text-slate-400">{device.status}</span>
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0 ml-1" />
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span>Preview: security details coming soon.</span>
            <span className="text-blue-400">Integration preview</span>
          </div>
        </div>
      ),
    },
  ];

  const selected = panels[activeIndex];
  const SelectedIcon = selected.icon;
  const inputs = {
    sleep: 'Sleep duration · stages · bedtime',
    recovery: 'Resting heart rate · HRV · recent activity',
    activity: 'Movement · session duration · effort',
    nutrition: 'Meal notes · hydration entries · routines',
    biomarkers: 'Values and ranges entered in a sample report',
    longevity: 'Illustrative values shown across time',
    coach: 'Example prompts and a scripted conversation',
    wearables: 'Device categories shown as a preview',
  }[selected.id];

  return (
    <section id="dimensions" className="dimension-explorer">
      <div className="dimension-explorer__inner">
        <header className="dimension-explorer__heading">
          <span>One system, different signals</span>
          <h2>Eight ways to understand <em>your day.</em></h2>
          <p>Choose a view to see what it includes and how it could help put your routines in context.</p>
        </header>
        <div className="dimension-explorer__layout">
          <div className="dimension-explorer__list" role="group" aria-label="Health dimensions">
            {panels.map((panel, index) => {
              const Icon = panel.icon;
              return <button key={panel.id} type="button" aria-pressed={activeIndex === index} onClick={() => setActiveIndex(index)} className={activeIndex === index ? 'is-active' : ''}>
                <span className="dimension-explorer__icon"><Icon size={18} /></span>
                <span><strong>{panel.title}</strong><small>{panel.tag}</small></span>
                <span className="dimension-explorer__index">{String(index + 1).padStart(2, '0')}</span>
              </button>;
            })}
          </div>
          <div className="dimension-explorer__detail" id="dimension-panel" aria-live="polite">
            <div className="dimension-explorer__detail-copy">
              <span className="dimension-explorer__selected"><SelectedIcon size={17} /> {selected.tag}</span>
              <h3>{selected.title}</h3>
              <p>{selected.description}</p>
              <div className="dimension-explorer__input"><small>IN THIS SAMPLE VIEW</small><span>{inputs}</span></div>
              <button type="button" onClick={() => onOpenAuth('signup')}>Explore the preview <ArrowRight size={16} /></button>
            </div>
            <div className="dimension-explorer__mockup">{selected.mockup}</div>
          </div>
        </div>
        <p className="dimension-explorer__disclaimer">Illustrative sample screens. No live health data or device connections.</p>
      </div>
    </section>
  );
}
