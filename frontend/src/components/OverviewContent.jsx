// Render the role-aware overview dashboard matching mobile OverviewContent.tsx.
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatValue, getFeature, permitted } from '../lib/feature-client.mjs';
import Card from './ui/Card';

export default function OverviewContent({ summary = {} }) {
  const { user } = useAuth();
  const display = (key) => (summary[key] == null ? '—' : formatValue(summary[key]));
  const canLog = permitted(getFeature('waste')?.create, user);
  const operational = ['STAFF', 'WASTE_STAFF', 'CAMPUS_ADMIN', 'ADMIN', 'PLATFORM_ADMIN'].includes(
    user?.role
  );

  const shortcuts = [
    ...(canLog
      ? [{ title: 'Log waste', icon: 'add', to: '/operations/waste/entry' }]
      : []),
    { title: 'Marketplace', icon: 'shopping_bag', to: '/features/listings' },
    {
      title: operational ? 'Your tasks' : 'Your impact',
      icon: operational ? 'check_box' : 'bar_chart',
      to: operational ? '/features/tasks' : '/features/impact',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Footprint Hero Card */}
      <Card className="bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/40 dark:border-emerald-800/50 p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <span className="material-symbols-outlined text-[18px]">eco</span>
            <span className="text-xs font-bold uppercase tracking-wider">
              {user?.campusId ? 'Campus footprint' : 'Workspace footprint'}
            </span>
          </div>
          <span className="material-symbols-outlined text-[26px] text-emerald-700 dark:text-emerald-400">
            public
          </span>
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Waste logged</p>
          <p className="text-4xl sm:text-5xl font-bold tracking-tight text-emerald-900 dark:text-emerald-200 tabular-nums">
            {display('wasteLoggedKg')}
            <span className="text-xl sm:text-2xl font-medium ml-1.5">kg</span>
          </p>
          <p className="text-sm text-emerald-800/80 dark:text-emerald-300/80">
            Every small action adds up.
          </p>
        </div>

        <div className="border-t border-emerald-700/15 dark:border-emerald-400/15 pt-4 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-sm">
          <span className="material-symbols-outlined text-[18px]">cloud</span>
          <span>{display('estimatedWasteOffsetKg')} kg estimated waste offset</span>
        </div>
      </Card>

      {/* Make a Difference Shortcuts */}
      <section className="space-y-3">
        <h2 className="text-base font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Make a difference
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {shortcuts.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-2xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#1a1d1b] p-5 flex flex-col items-center justify-center gap-3 text-center hover:border-emerald-300 dark:hover:border-emerald-700/60 transition-all shadow-xs"
            >
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
              </div>
              <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                {item.title}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Points Balance Card */}
      <Card className="p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 tabular-nums">
              {display('points')}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">Your points balance</p>
          </div>
        </div>
        <Link
          to="/features/rewards"
          className="text-sm font-semibold text-[var(--accent-emerald)] hover:opacity-80 shrink-0"
        >
          Rewards
        </Link>
      </Card>

      {/* Resources at a Glance */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold tracking-tight text-stone-900 dark:text-stone-50">
            Resources at a glance
          </h2>
          <Link
            to="/features/esg"
            className="text-xs font-semibold text-[var(--accent-emerald)] hover:opacity-80"
          >
            Details
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              key: 'recordedEnergyKwh',
              label: 'Energy recorded',
              unit: 'kWh',
              icon: 'bolt',
              iconClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
              to: '/features/energy',
            },
            {
              key: 'recordedWaterGallons',
              label: 'Water recorded',
              unit: 'gal',
              icon: 'water_drop',
              iconClass: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-400',
              to: '/features/water',
            },
          ].map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className="rounded-2xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#1a1d1b] p-5 space-y-4 hover:border-emerald-300 dark:hover:border-emerald-700/60 transition-all shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.iconClass}`}>
                  <span className="material-symbols-outlined text-[19px]">{item.icon}</span>
                </div>
                <span className="material-symbols-outlined text-[16px] text-stone-400">
                  open_in_new
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 tabular-nums">
                  {display(item.key)}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {item.label} · {item.unit}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Better, together */}
      <section className="space-y-3">
        <h2 className="text-base font-bold tracking-tight text-stone-900 dark:text-stone-50">
          Better, together
        </h2>
        <Card className="divide-y divide-stone-100 dark:divide-stone-800/80 overflow-hidden p-0">
          {[
            {
              title: 'Campus events',
              subtitle: 'Find your next way to get involved',
              icon: 'calendar_today',
              to: '/features/events',
            },
            {
              title: 'Community',
              subtitle: 'Connect with your campus',
              icon: 'groups',
              to: '/features/posts',
            },
            {
              title: 'Learning hub',
              subtitle: 'Build a little more know-how',
              icon: 'menu_book',
              to: '/features/courses',
            },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3.5 px-5 py-4 hover:bg-stone-50 dark:hover:bg-[#232725] transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  {item.title}
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                  {item.subtitle}
                </p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-stone-400">
                chevron_right
              </span>
            </Link>
          ))}
        </Card>
      </section>

      {/* Notifications Shortcut */}
      <Link
        to="/features/notifications"
        className="flex items-center justify-between gap-3 px-2 py-2 text-sm text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          <span>
            {summary.unreadNotifications == null
              ? 'Notifications'
              : `${display('unreadNotifications')} unread notification${summary.unreadNotifications === 1 ? '' : 's'}`}
          </span>
        </div>
        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
      </Link>
    </div>
  );
}
