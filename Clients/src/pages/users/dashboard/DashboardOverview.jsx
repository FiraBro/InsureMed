import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FiBell, FiCreditCard, FiFileText, FiGrid, FiPlus, FiShield } from "react-icons/fi";
import { Badge } from "@/components/ui/badge";
// import "./dashboard.css";
import { useAuthStore } from "@/stores/authStore";
import { fetchUserDashboard } from "@/services/dashboardService";

const list = (v) => (Array.isArray(v) ? v : []);
const normalize = (data) => ({
  stats: { activePolicies: 0, pendingClaims: 0, approvedClaims: 0, totalCoverage: 0, ...data?.stats },
  policies: list(data?.policies),
  recentClaims: list(data?.recentClaims),
  recentPayments: list(data?.recentPayments),
  notifications: list(data?.notifications),
});

const currency = (v) => new Intl.NumberFormat(undefined, {
  style: "currency", currency: "ETB", maximumFractionDigits: 0,
}).format(Number(v) || 0);

const date = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime())
    ? d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "—";
};

function CountUp({ value, format = String }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(Math.max((now - start) / 900, 0), 1);
      setShown(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <><span aria-hidden="true">{format(shown)}</span><span className="sr-only">{format(target)}</span></>;
}

// Share of the policy term already used, with the days remaining.
function Term({ start, end }) {
  const from = new Date(start || NaN).getTime();
  const to = new Date(end || NaN).getTime();
  if (!(to > from)) return null;
  const used = Math.min(Math.max((Date.now() - from) / (to - from), 0), 1);
  const days = Math.ceil((to - Date.now()) / 86400000);
  return (
    <span className="mt-2 block max-w-xs">
      <span className="block h-1.5 overflow-hidden rounded-full bg-violet-100">
        <span className="block h-full" style={{ width: `${used * 100}%` }}>
          <span className="dash-fill block h-full rounded-full bg-gradient-to-r from-[#4285f4] to-[#9b72cb]" />
        </span>
      </span>
      <span className={`mt-1 block text-xs ${days <= 30 ? "font-medium text-amber-700" : ""}`}>
        {days > 0 ? `${days} ${days === 1 ? "day" : "days"} left` : "Term ended"}
      </span>
    </span>
  );
}

const ACTIONS = [
  ["File a claim", "/dashboard/claims/new", FiPlus],
  ["Browse plans", "/dashboard/plans", FiGrid],
  ["My policies", "/dashboard/my-policies", FiShield],
  ["Notifications", "/dashboard/notifications", FiBell],
];

const TONES = {
  active: "emerald", approved: "emerald", paid: "emerald", renewed: "emerald",
  pending: "amber", processing: "amber", pending_renewal: "amber",
  rejected: "red", expired: "red", cancelled: "red", failed: "red",
};
const TONE_CLASS = {
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  red: "border-red-200 bg-red-50 text-red-700",
  slate: "border-slate-200 bg-slate-50 text-slate-600",
};

const Status = ({ status }) => (
  <Badge variant="outline" className={`shrink-0 capitalize ${TONE_CLASS[TONES[status?.toLowerCase()] || "slate"]}`}>
    {(status || "unknown").replaceAll("_", " ")}
  </Badge>
);

const linkClass = "ohims-focus rounded text-sm font-medium text-violet-700 hover:underline";

function Panel({ title, to, action = "View all", className = "", delay = 0, children }) {
  return (
    <section style={{ animationDelay: `${delay}ms` }} className={`dash-rise min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {to && <Link to={to} className={linkClass}>{action}</Link>}
      </div>
      {children}
    </section>
  );
}

const Empty = ({ icon: Icon, text, to, action }) => (
  <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
    <Icon className="ohims-float text-violet-500" size={28} aria-hidden="true" />
    <p className="text-sm text-slate-500">{text}</p>
    {to && <Link to={to} className={linkClass}>{action}</Link>}
  </div>
);

const Row = ({ title, detail, children }) => (
  <li className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-violet-50/50">
    <div className="min-w-0">
      <p className="truncate text-sm font-medium text-slate-900">{title}</p>
      <div className="mt-1 text-sm text-slate-500">{detail}</div>
    </div>
    {children}
  </li>
);

// Last six calendar months, in order, including months with no activity.
function monthlyActivity(policies, claims) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleDateString(undefined, { month: "short" }), Policies: 0, Claims: 0 };
  });
  const count = (items, field) => items.forEach((item) => {
    const d = new Date(item.createdAt || item.submittedAt || item.startDate);
    const hit = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (hit) hit[field] += 1;
  });
  count(policies, "Policies");
  count(claims, "Claims");
  return months;
}

export default function DashboardOverview() {
  const user = useAuthStore((state) => state.user);
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || "there";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    return fetchUserDashboard()
      .then((res) => setData(normalize(res)))
      .catch((err) => setError(err.response?.data?.message || err.message || "Unable to load your dashboard."));
  }, []);

  useEffect(() => { load(); }, [load]);

  const chart = useMemo(() => (data ? monthlyActivity(data.policies, data.recentClaims) : []), [data]);

  if (!data) {
    return error ? (
      <div role="alert" className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm text-red-700">{error}</p>
        <button type="button" onClick={load} className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">Try again</button>
      </div>
    ) : (
      <div role="status" aria-label="Loading your dashboard" className="mx-auto max-w-7xl space-y-6 motion-safe:animate-pulse">
        <div className="h-10 w-64 rounded-lg bg-slate-200" />
        <div className="h-36 rounded-xl bg-slate-200" />
        <div className="h-72 rounded-xl bg-slate-200" />
      </div>
    );
  }

  const { stats, policies, recentClaims, recentPayments, notifications } = data;
  const next = stats.nextPayment;
  const overdue = next?.amount && next?.dueDate && new Date(next.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
  const figures = [
    ["Active policies", stats.activePolicies],
    ["Pending claims", stats.pendingClaims],
    ["Approved claims", stats.approvedClaims],
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="dash-rise flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back, {firstName}</h1>
          <p className="mt-1 text-sm text-slate-500">Your policies, claims and payments in one place.</p>
        </div>
        <Link to="/dashboard/claims/new" className="ohims-focus inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl motion-reduce:transform-none">
          <FiPlus aria-hidden="true" /> File a claim
        </Link>
      </header>

      <section aria-label="Account summary" className="dash-hero grid overflow-hidden rounded-2xl text-white shadow-lg shadow-violet-200 lg:grid-cols-3">
        <div className="p-6 lg:col-span-2">
          <p className="text-sm text-blue-100">Total coverage</p>
          <p className="mt-2 text-4xl font-semibold tabular-nums tracking-tight"><CountUp value={stats.totalCoverage} format={currency} /></p>
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
            {figures.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-blue-100">{label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums"><CountUp value={value} /></dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={`p-6 ${overdue ? "bg-red-800" : "bg-white/10 backdrop-blur"}`}>
          <p className="text-sm text-blue-100">{overdue ? "Payment overdue" : "Next payment"}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{next?.amount ? <CountUp value={next.amount} format={currency} /> : "Nothing due"}</p>
          {next?.dueDate && next?.amount ? <p className="mt-2 text-sm text-blue-100">Due {date(next.dueDate)}</p> : null}
        </div>
      </section>

      <nav aria-label="Quick actions" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ACTIONS.map(([label, to, Icon], i) => (
          <div key={to} className="dash-rise" style={{ animationDelay: `${120 + i * 70}ms` }}>
            <Link to={to} className="ohims-focus dash-lift flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-800">
              <span className="rounded-xl bg-gradient-to-br from-blue-50 to-violet-100 p-2.5 text-violet-700"><Icon size={18} aria-hidden="true" /></span>
              {label}
            </Link>
          </div>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Your policies" delay={250} to="/dashboard/my-policies" className="lg:col-span-2">
          {policies.length === 0 ? (
            <Empty icon={FiShield} text="You don’t have any policies yet." to="/dashboard/plans" action="Browse policies" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {policies.slice(0, 5).map((p) => (
                <Row key={p._id || p.id}
                  title={p.planId?.name || p.planSnapshot?.name || p.planName || "Insurance policy"}
                  detail={<>Policy {p.policyNumber || p._id || p.id}<br />{currency(p.planSnapshot?.coverageAmount ?? p.planId?.coverageAmount ?? p.coverageAmount)} cover, ends {date(p.endDate || p.renewalDate)}{p.status?.toLowerCase() === "active" && <Term start={p.startDate} end={p.endDate || p.renewalDate} />}</>}>
                  <Status status={p.status} />
                </Row>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent activity" delay={320} to="/dashboard/notifications">
          {notifications.length === 0 ? <Empty icon={FiBell} text="You’re all caught up." /> : (
            <ul className="divide-y divide-slate-100">
              {notifications.slice(0, 4).map((n) => (
                <Row key={n._id || n.id} title={n.title || n.category || "Account update"}
                  detail={<>{n.message || n.description || "Your account was updated."}<br /><span className="text-xs">{date(n.createdAt)}</span></>} />
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Activity over the last 6 months" delay={390} className="lg:col-span-3">
          {chart.every((m) => !m.Policies && !m.Claims) ? <Empty icon={FiFileText} text="No activity in the last 6 months." /> : (
            <div className="h-64 p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ left: -24 }}>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} fontSize={12} />
                  <Tooltip cursor={{ fill: "#f5f3ff" }} />
                  <Legend iconType="circle" />
                  <Bar dataKey="Policies" fill="#4285f4" animationDuration={900} radius={[4, 4, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="Claims" fill="#9b72cb" animationBegin={250} animationDuration={900} radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Recent claims" delay={460} to="/dashboard/show/claims" className="lg:col-span-2">
          {recentClaims.length === 0 ? (
            <Empty icon={FiFileText} text="No claims have been submitted." to="/dashboard/claims/new" action="File a claim" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentClaims.slice(0, 5).map((c) => (
                <Row key={c._id || c.id}
                  title={`${c.claimType || c.policyNumber || "Claim"} #${String(c.claimNumber || c._id || c.id).slice(-8)}`}
                  detail={`${currency(c.amount)}, submitted ${date(c.submittedAt || c.createdAt)}`}>
                  <Status status={c.status} />
                </Row>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent payments" delay={530}>
          {recentPayments.length === 0 ? <Empty icon={FiCreditCard} text="No payments yet." /> : (
            <ul className="divide-y divide-slate-100">
              {recentPayments.slice(0, 5).map((p) => (
                <Row key={p._id || p.id} title={p.description || p.policyNumber || "Premium payment"}
                  detail={<>{currency(p.amount)}<br />{date(p.paidAt || p.createdAt)}</>}>
                  <Status status={p.status} />
                </Row>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}