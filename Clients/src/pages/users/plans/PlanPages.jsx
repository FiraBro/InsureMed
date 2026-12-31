// PlansPage.jsx
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Shield,
  CheckCircle,
  Users,
  Building,
  UserCheck,
  GraduationCap,
  Heart,
  Search,
  ChevronDown,
  ArrowUpDown,
  Scale,
  RotateCcw,
  Star,
  X,
} from "lucide-react";
import { usePlans } from "@/hooks/usePlan";
import PlanComparisonModal from "./PlanComparisonModal";

const MAX_COMPARE = 3;

// Same color palette as before (classes written in full so Tailwind keeps them)
const PLAN_COLORS = {
  gold: {
    gradient: "from-amber-500 to-yellow-500",
    text: "text-amber-600",
    soft: "bg-amber-50",
    ink: "text-white",
  },
  silver: {
    gradient: "from-gray-400 to-gray-300",
    text: "text-gray-600",
    soft: "bg-gray-100",
    ink: "text-gray-900",
  },
  blue: {
    gradient: "from-blue-500 to-cyan-500",
    text: "text-blue-600",
    soft: "bg-blue-50",
    ink: "text-white",
  },
  green: {
    gradient: "from-emerald-500 to-green-500",
    text: "text-emerald-600",
    soft: "bg-emerald-50",
    ink: "text-white",
  },
  purple: {
    gradient: "from-purple-500 to-violet-500",
    text: "text-purple-600",
    soft: "bg-purple-50",
    ink: "text-white",
  },
  indigo: {
    gradient: "from-indigo-500 to-blue-500",
    text: "text-indigo-600",
    soft: "bg-indigo-50",
    ink: "text-white",
  },
  red: {
    gradient: "from-red-500 to-pink-500",
    text: "text-red-600",
    soft: "bg-red-50",
    ink: "text-white",
  },
  default: {
    gradient: "from-blue-500 to-indigo-500",
    text: "text-blue-600",
    soft: "bg-blue-50",
    ink: "text-white",
  },
};

const getPlanColor = (scheme) => PLAN_COLORS[scheme] || PLAN_COLORS.default;

const getPlanIcon = (type) => {
  switch ((type || "").toLowerCase()) {
    case "corporate":
    case "group":
      return Building;
    case "senior":
      return UserCheck;
    case "student":
      return GraduationCap;
    case "family":
      return Users;
    default:
      return Heart;
  }
};

const formatCoverage = (amount, currency) => {
  if (amount == null || amount === "") return "-";
  const num = Number(amount);
  const label = !currency || currency === "USD" || currency === "ETB" ? "ETB" : currency;
  return Number.isFinite(num) ? `${label} ${num.toLocaleString()}` : amount;
};

// One shared column template so the header and every row line up on large screens
const COLS =
  "lg:grid-cols-[minmax(0,2.5fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_auto]";

// --------------------------
// One plan row
// --------------------------
function PlanRow({
  plan,
  isSelected,
  compareDisabled,
  onToggleCompare,
  onApply,
  onDetails,
}) {
  const [open, setOpen] = useState(false);
  const Icon = getPlanIcon(plan.planType);
  const color = getPlanColor(plan.colorScheme);
  const features = plan.features || [];

  return (
    <li
      className={`relative transition-colors ${
        isSelected
          ? "bg-blue-50/40 hover:bg-blue-50/60"
          : "bg-white hover:bg-gray-50/70"
      }`}
    >
      <div className={`grid gap-4 px-5 py-4 sm:px-6 lg:items-center ${COLS}`}>
        {/* Plan identity */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex flex-shrink-0 items-center">
            <Checkbox
              id={`compare-${plan._id}`}
              checked={isSelected}
              disabled={compareDisabled}
              onCheckedChange={() => onToggleCompare(plan)}
              aria-label={`Select ${plan.name} for comparison`}
              className="h-4 w-4 rounded border-slate-300 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 disabled:cursor-not-allowed"
            />
          </div>
          <div
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${color.gradient} ${color.ink}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-gray-900">
                {plan.name}
              </h3>
              {plan.isPopular && (
                <Badge
                  variant="outline"
                  className="border-amber-200 bg-amber-50 px-2 py-0 text-[11px] font-medium text-amber-700 shadow-none"
                >
                  Popular
                </Badge>
              )}
            </div>
            <p className="truncate text-sm text-gray-500">
              {plan.category || "General Plan"}
              <span className="text-gray-300"> | </span>
              <span className="capitalize">{plan.planType || "general"}</span>
              {Number(plan.rating) > 0 && (
                <>
                  <span className="text-gray-300"> | </span>
                  <span className="inline-flex items-center gap-0.5 text-gray-600 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {Number(plan.rating).toFixed(1)}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Stats: 3 columns on mobile, become grid children on large screens */}
        <div className="grid grid-cols-3 gap-3 lg:contents">
          <div className="min-w-0">
            <p className="text-xs text-gray-500 lg:hidden">Coverage</p>
            <p className="line-clamp-2 text-sm font-medium tabular-nums text-gray-900">
              {formatCoverage(plan.coverageAmount, plan.currency)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 lg:hidden">Members</p>
            <p className="text-sm text-gray-700">
              {plan.maxMembers
                ? `${plan.maxMembers} ${plan.maxMembers === 1 ? "Member" : "Members"}`
                : "Individual Plan"}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 lg:hidden">Waiting period</p>
            <p className="text-sm text-gray-700">
              {plan.waitingPeriod || "N/A"}
            </p>
          </div>
        </div>

        {/* Price */}
        <div>
          <div className="flex items-baseline gap-1">
            <span className="flex items-center text-2xl font-bold tabular-nums text-gray-900">
              <span className="mr-1 text-base">
                {!plan.currency ||
                plan.currency === "USD" ||
                plan.currency === "ETB"
                  ? "ETB"
                  : plan.currency}
              </span>
              {Number(plan.premium || 0).toLocaleString()}
            </span>
            <span className="text-sm text-gray-500">
              /{plan.premiumFrequency || "month"}
            </span>
          </div>
          <p className="text-xs text-gray-500">Premium starts from</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            className={`bg-gradient-to-r ${color.gradient} ${color.ink} font-medium hover:opacity-90 cursor-pointer`}
            onClick={() => onApply(plan)}
          >
            Apply Now
          </Button>
          <Button
            variant="outline"
            className="border-gray-300 hover:bg-gray-50 cursor-pointer"
            onClick={() => onDetails(plan._id)}
          >
            View Details
          </Button>
        </div>
      </div>

      {/* Benefits toggle + quick compare label */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-3 sm:px-6">
        {features.length > 0 ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${color.soft} ${color.text} focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400`}
          >
            {open ? "Hide benefits" : `Show ${features.length} benefits`}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        ) : (
          <span />
        )}

        <label
          htmlFor={`compare-${plan._id}`}
          className={`inline-flex items-center gap-1.5 text-xs font-medium select-none ${
            compareDisabled
              ? "cursor-not-allowed text-slate-400"
              : isSelected
                ? "cursor-pointer text-blue-700"
                : "cursor-pointer text-slate-500 hover:text-slate-800"
          }`}
        >
          <Scale className="h-3.5 w-3.5" />
          {isSelected
            ? "Added to compare"
            : compareDisabled
              ? `Max ${MAX_COMPARE} selected`
              : "Compare"}
        </label>
      </div>

      {features.length > 0 && open && (
        <motion.ul
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="grid gap-x-6 gap-y-2 px-5 pb-4 sm:grid-cols-2 sm:px-6 xl:grid-cols-3"
        >
          {features.map((feature, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-sm text-gray-700"
            >
              <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
              {feature}
            </li>
          ))}
        </motion.ul>
      )}
    </li>
  );
}

// --------------------------
// Page
// --------------------------
export default function PlansPage() {
  const [planType, setPlanType] = useState("");
  const [category, setCategory] = useState("all");
  const [frequency, setFrequency] = useState("all");
  const [maxPremium, setMaxPremium] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPlans, setSelectedPlans] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const navigate = useNavigate();

  // Debounce the value; the query refetches by itself when params change
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(t);
  }, [search]);

  const { listPublic } = usePlans();
  const plansQuery = listPublic({
    search: debouncedSearch || undefined,
    planType: planType || undefined,
  });

  const rawPlans = useMemo(
    () =>
      Array.isArray(plansQuery.data)
        ? plansQuery.data
        : plansQuery.data?.data || [],
    [plansQuery.data],
  );

  const availableCategories = useMemo(() => {
    const set = new Set();
    rawPlans.forEach((plan) => {
      if (plan.category) set.add(plan.category);
    });
    return [...set].sort();
  }, [rawPlans]);

  const filteredAndSortedPlans = useMemo(() => {
    let list = rawPlans.filter((plan) => {
      if (category !== "all" && plan.category !== category) return false;
      if (
        frequency !== "all" &&
        (plan.premiumFrequency || "monthly").toLowerCase() !== frequency
      ) {
        return false;
      }
      if (maxPremium !== "all" && Number(plan.premium || 0) > Number(maxPremium)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "premium_asc":
        sorted.sort((a, b) => Number(a.premium || 0) - Number(b.premium || 0));
        break;
      case "premium_desc":
        sorted.sort((a, b) => Number(b.premium || 0) - Number(a.premium || 0));
        break;
      case "coverage_desc":
        sorted.sort(
          (a, b) =>
            Number(b.coverageAmount || 0) - Number(a.coverageAmount || 0),
        );
        break;
      case "rating_desc":
        sorted.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        break;
      default:
        sorted.sort((a, b) => {
          const popDiff = Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular));
          if (popDiff !== 0) return popDiff;
          return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
        });
        break;
    }

    return sorted;
  }, [rawPlans, category, frequency, maxPremium, sortBy]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    Boolean(planType) ||
    category !== "all" ||
    frequency !== "all" ||
    maxPremium !== "all" ||
    sortBy !== "featured";

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setPlanType("");
    setCategory("all");
    setFrequency("all");
    setMaxPremium("all");
    setSortBy("featured");
  };

  const selectedIds = useMemo(
    () => new Set(selectedPlans.map((p) => p._id)),
    [selectedPlans],
  );

  const handleToggleCompare = (plan) => {
    setSelectedPlans((prev) => {
      if (prev.some((p) => p._id === plan._id)) {
        return prev.filter((p) => p._id !== plan._id);
      }
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, plan];
    });
  };

  const handleRemoveCompare = (planId) => {
    setSelectedPlans((prev) => {
      const next = prev.filter((p) => p._id !== planId);
      if (next.length < 2) setCompareOpen(false);
      return next;
    });
  };

  const loading = plansQuery.isLoading;
  const error = plansQuery.isError ? plansQuery.error : null;

  const handleApply = (plan) => navigate(`/dashboard/apply/${plan._id}`);
  const handleDetails = (planId) => navigate(`/dashboard/plans/${planId}`);

  return (
    <section className={`py-6 sm:py-8 ${selectedPlans.length > 0 ? "pb-28" : ""}`}>
      <div className="w-full px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mb-6 space-y-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
                <Shield className="h-4 w-4" />
                Trusted by Thousands
              </div>
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Insurance Plans
              </h2>
              <p className="mt-1 max-w-xl text-sm text-gray-600">
                Search, filter, sort, and select up to {MAX_COMPARE} plans to
                compare coverage and benefits side by side.
              </p>
            </div>

            {!loading && !error && rawPlans.length > 0 && (
              <p className="text-sm font-medium text-slate-500">
                Showing{" "}
                <span className="tabular-nums text-slate-900">
                  {filteredAndSortedPlans.length}
                </span>{" "}
                of{" "}
                <span className="tabular-nums text-slate-900">
                  {rawPlans.length}
                </span>{" "}
                {rawPlans.length === 1 ? "plan" : "plans"}
              </p>
            )}
          </div>

          {/* Filter & Sort toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
              <div className="relative md:col-span-2 xl:col-span-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search plans..."
                  aria-label="Search plans"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Select
                value={planType || "all"}
                onValueChange={(value) =>
                  setPlanType(value === "all" ? "" : value)
                }
              >
                <SelectTrigger
                  aria-label="Filter by plan type"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white text-gray-700 focus:ring-blue-400"
                >
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="border-gray-100 bg-white">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="family">Family</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="group">Group</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                </SelectContent>
              </Select>

              <Select value={frequency} onValueChange={setFrequency}>
                <SelectTrigger
                  aria-label="Filter by billing frequency"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white text-gray-700 focus:ring-blue-400"
                >
                  <SelectValue placeholder="All Billing" />
                </SelectTrigger>
                <SelectContent className="border-gray-100 bg-white">
                  <SelectItem value="all">All Billing</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annually">Annually</SelectItem>
                </SelectContent>
              </Select>

              <Select value={maxPremium} onValueChange={setMaxPremium}>
                <SelectTrigger
                  aria-label="Filter by maximum premium"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white text-gray-700 focus:ring-blue-400"
                >
                  <SelectValue placeholder="Any Price" />
                </SelectTrigger>
                <SelectContent className="border-gray-100 bg-white">
                  <SelectItem value="all">Any Price</SelectItem>
                  <SelectItem value="500">Up to ETB 500</SelectItem>
                  <SelectItem value="1000">Up to ETB 1,000</SelectItem>
                  <SelectItem value="2500">Up to ETB 2,500</SelectItem>
                  <SelectItem value="5000">Up to ETB 5,000</SelectItem>
                  <SelectItem value="10000">Up to ETB 10,000</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger
                  aria-label="Sort plans"
                  className="h-10 w-full rounded-xl border border-gray-200 bg-white text-gray-700 focus:ring-blue-400"
                >
                  <ArrowUpDown className="mr-2 h-4 w-4 text-slate-400" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="border-gray-100 bg-white">
                  <SelectItem value="featured">Featured First</SelectItem>
                  <SelectItem value="premium_asc">Premium: Low to High</SelectItem>
                  <SelectItem value="premium_desc">Premium: High to Low</SelectItem>
                  <SelectItem value="coverage_desc">Coverage: High to Low</SelectItem>
                  <SelectItem value="rating_desc">Rating: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(availableCategories.length > 1 || hasActiveFilters) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  {availableCategories.length > 1 && (
                    <>
                      <span className="text-xs font-medium text-slate-500">
                        Category:
                      </span>
                      <button
                        type="button"
                        onClick={() => setCategory("all")}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          category === "all"
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        All
                      </button>
                      {availableCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            category === cat
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </>
                  )}
                </div>

                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-8 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Reset filters
                  </Button>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Plans list */}
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50/50 py-12 text-center">
            <p className="text-red-600">
              {error?.message || "Failed to load plans"}
            </p>
            <Button
              onClick={() => plansQuery.refetch()}
              className="mt-4 bg-red-600 hover:bg-red-700 cursor-pointer"
            >
              Retry
            </Button>
          </div>
        ) : filteredAndSortedPlans.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <Shield className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-base font-medium text-slate-700">
              No matching plans found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search or filter criteria.
            </p>
            {hasActiveFilters && (
              <Button
                variant="outline"
                onClick={clearFilters}
                className="mt-4 border-slate-300 cursor-pointer"
              >
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Column headers (large screens only) */}
            <div
              className={`hidden gap-4 border-b border-gray-200 bg-gray-50 px-6 py-3 pl-6 text-xs font-medium text-gray-500 lg:grid ${COLS}`}
            >
              <span>Plan</span>
              <span>Coverage</span>
              <span>Members</span>
              <span>Waiting period</span>
              <span>Premium</span>
              <span className="text-right">Actions</span>
            </div>

            <ul className="divide-y divide-gray-100">
              {filteredAndSortedPlans.map((plan) => {
                const isSelected = selectedIds.has(plan._id);
                const compareDisabled =
                  !isSelected && selectedPlans.length >= MAX_COMPARE;

                return (
                  <PlanRow
                    key={plan._id}
                    plan={plan}
                    isSelected={isSelected}
                    compareDisabled={compareDisabled}
                    onToggleCompare={handleToggleCompare}
                    onApply={handleApply}
                    onDetails={handleDetails}
                  />
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Floating Comparison Bar */}
      <AnimatePresence>
        {selectedPlans.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="region"
            aria-label="Plan comparison selection"
            className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md lg:left-[calc(50%+8rem)]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
                  <Scale className="h-4 w-4" />
                  {selectedPlans.length}/{MAX_COMPARE} Selected
                </span>
                {selectedPlans.map((plan) => (
                  <span
                    key={plan._id}
                    className="inline-flex max-w-[180px] items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
                  >
                    <span className="truncate">{plan.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCompare(plan._id)}
                      aria-label={`Remove ${plan.name}`}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPlans([])}
                  className="text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Clear
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={selectedPlans.length < 2}
                  onClick={() => setCompareOpen(true)}
                  className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  Compare ({selectedPlans.length})
                </Button>
              </div>
            </div>
            {selectedPlans.length < 2 && (
              <p className="mt-1.5 text-xs text-slate-500">
                Select at least 2 plans to open the side-by-side comparison.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison Modal */}
      <PlanComparisonModal
        plans={selectedPlans}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        onRemove={handleRemoveCompare}
        onApply={handleApply}
        onDetails={handleDetails}
      />
    </section>
  );
}
