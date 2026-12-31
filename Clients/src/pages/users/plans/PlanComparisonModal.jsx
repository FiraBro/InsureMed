import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  Minus,
  Star,
  TrendingUp,
  X,
} from "lucide-react";

const getCurrencyLabel = (currency) =>
  !currency || currency === "USD" || currency === "ETB" ? "ETB" : currency;

const formatMoney = (value, currency) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return value || "—";
  return `${getCurrencyLabel(currency)} ${num.toLocaleString()}`;
};

const getAnnualEstimate = (plan) => {
  if (
    plan?.annualPremium != null &&
    plan?.annualPremium !== "" &&
    Number.isFinite(Number(plan.annualPremium))
  ) {
    return Number(plan.annualPremium);
  }
  const premium = Number(plan?.premium) || 0;
  const freq = (plan?.premiumFrequency || "monthly").toLowerCase();
  if (freq === "monthly") return premium * 12;
  if (freq === "quarterly") return premium * 4;
  return premium;
};

export default function PlanComparisonModal({
  plans,
  open,
  onOpenChange,
  onRemove,
  onApply,
  onDetails,
}) {
  const allFeatures = useMemo(() => {
    const seen = new Set();
    const list = [];
    plans.forEach((plan) => {
      (plan.features || []).forEach((feature) => {
        const key = String(feature).trim().toLowerCase();
        if (key && !seen.has(key)) {
          seen.add(key);
          list.push(String(feature).trim());
        }
      });
    });
    return list;
  }, [plans]);

  const highlights = useMemo(() => {
    if (plans.length < 2) {
      return { lowestAnnual: null, highestCoverage: null, lowestDeductible: null };
    }
    const annuals = plans.map(getAnnualEstimate);
    const minAnnual = Math.min(...annuals);
    const maxAnnual = Math.max(...annuals);

    const coverages = plans.map((p) => Number(p.coverageAmount) || 0);
    const maxCoverage = Math.max(...coverages);
    const minCoverage = Math.min(...coverages);

    const deductibles = plans
      .map((p) => (p.deductible == null ? null : Number(p.deductible)))
      .filter((v) => v != null && Number.isFinite(v));
    const minDeductible = deductibles.length ? Math.min(...deductibles) : null;
    const maxDeductible = deductibles.length ? Math.max(...deductibles) : null;

    return {
      lowestAnnual: minAnnual !== maxAnnual ? minAnnual : null,
      highestCoverage: maxCoverage !== minCoverage ? maxCoverage : null,
      lowestDeductible:
        minDeductible != null && minDeductible !== maxDeductible
          ? minDeductible
          : null,
    };
  }, [plans]);

  const hasExclusions = plans.some(
    (plan) => Array.isArray(plan.exclusions) && plan.exclusions.length > 0,
  );

  const hasFeature = (plan, target) => {
    const normalized = target.trim().toLowerCase();
    return (plan.features || []).some(
      (f) => String(f).trim().toLowerCase() === normalized,
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[calc(100vw-2rem)] max-h-[88vh] overflow-hidden flex flex-col gap-0 rounded-2xl border-slate-200 bg-white p-0">
        <DialogHeader className="border-b border-slate-200 px-6 py-4 pr-12 text-left">
          <DialogTitle className="text-xl font-bold text-slate-900">
            Compare Insurance Plans
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Side-by-side comparison of {plans.length} selected{" "}
            {plans.length === 1 ? "plan" : "plans"} to help you choose the best
            coverage.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="w-44 px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 align-bottom">
                  Criteria
                </th>
                {plans.map((plan) => {
                  const isBestPrice =
                    highlights.lowestAnnual != null &&
                    getAnnualEstimate(plan) === highlights.lowestAnnual;
                  const isBestCoverage =
                    highlights.highestCoverage != null &&
                    Number(plan.coverageAmount) === highlights.highestCoverage;

                  return (
                    <th
                      key={plan._id}
                      className="min-w-[200px] border-l border-slate-200 px-5 py-4 text-left align-top font-normal"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {plan.isPopular && (
                              <Badge className="bg-orange-50 text-orange-700 border-orange-200 shadow-none text-[10px] px-1.5 py-0">
                                <TrendingUp className="mr-1 h-3 w-3" /> Popular
                              </Badge>
                            )}
                            {isBestPrice && (
                              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 shadow-none text-[10px] px-1.5 py-0">
                                Best Price
                              </Badge>
                            )}
                            {isBestCoverage && (
                              <Badge className="bg-blue-50 text-blue-700 border-blue-200 shadow-none text-[10px] px-1.5 py-0">
                                Top Coverage
                              </Badge>
                            )}
                          </div>
                          <p className="text-base font-bold text-slate-900 leading-snug">
                            {plan.name}
                          </p>
                          <p className="text-xs text-slate-500 capitalize mt-0.5">
                            {plan.planType || "General"} •{" "}
                            {plan.category || "Health Insurance"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(plan._id)}
                          aria-label={`Remove ${plan.name} from comparison`}
                          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {/* Pricing */}
              <CompareRow label="Premium">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5">
                    <span className="text-lg font-bold tabular-nums text-slate-900">
                      {formatMoney(plan.premium, plan.currency)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {" "}
                      /{plan.premiumFrequency || "monthly"}
                    </span>
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Est. Annual Cost">
                {plans.map((plan) => {
                  const est = getAnnualEstimate(plan);
                  const isLowest =
                    highlights.lowestAnnual != null &&
                    est === highlights.lowestAnnual;
                  return (
                    <td
                      key={plan._id}
                      className={`border-l border-slate-100 px-5 py-3.5 tabular-nums ${
                        isLowest
                          ? "bg-emerald-50/40 font-semibold text-emerald-700"
                          : "text-slate-700"
                      }`}
                    >
                      {formatMoney(est, plan.currency)}/yr
                    </td>
                  );
                })}
              </CompareRow>

              <CompareRow label="Coverage Amount">
                {plans.map((plan) => {
                  const isHighest =
                    highlights.highestCoverage != null &&
                    Number(plan.coverageAmount) === highlights.highestCoverage;
                  return (
                    <td
                      key={plan._id}
                      className={`border-l border-slate-100 px-5 py-3.5 tabular-nums ${
                        isHighest
                          ? "bg-blue-50/40 font-semibold text-blue-700"
                          : "font-medium text-slate-900"
                      }`}
                    >
                      {formatMoney(plan.coverageAmount, plan.currency)}
                    </td>
                  );
                })}
              </CompareRow>

              <CompareRow label="Deductible">
                {plans.map((plan) => {
                  const isLowest =
                    highlights.lowestDeductible != null &&
                    Number(plan.deductible) === highlights.lowestDeductible;
                  return (
                    <td
                      key={plan._id}
                      className={`border-l border-slate-100 px-5 py-3.5 tabular-nums ${
                        isLowest
                          ? "bg-emerald-50/40 font-semibold text-emerald-700"
                          : "text-slate-700"
                      }`}
                    >
                      {plan.deductible != null
                        ? formatMoney(plan.deductible, plan.currency)
                        : "—"}
                    </td>
                  );
                })}
              </CompareRow>

              <CompareRow label="Max Members">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5 text-slate-700">
                    {plan.maxMembers
                      ? `${plan.maxMembers} ${plan.maxMembers === 1 ? "Member" : "Members"}`
                      : "Individual"}
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Age Eligibility">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5 text-slate-700">
                    {plan.minAge != null && plan.maxAge != null
                      ? `${plan.minAge} – ${plan.maxAge} yrs`
                      : "—"}
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Waiting Period">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5 text-slate-700">
                    {plan.waitingPeriod || "None"}
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Hospital Network">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5 text-slate-700">
                    {plan.networkSize || "—"}
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Validity Period">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5 text-slate-700">
                    {plan.validityPeriod ? `${plan.validityPeriod} days` : "—"}
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Member Rating">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5">
                    {Number(plan.rating) > 0 ? (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800 tabular-nums">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {Number(plan.rating).toFixed(1)}
                        {plan.reviews ? (
                          <span className="text-xs font-normal text-slate-500">
                            ({plan.reviews})
                          </span>
                        ) : null}
                      </span>
                    ) : (
                      <span className="text-slate-400">Not rated</span>
                    )}
                  </td>
                ))}
              </CompareRow>

              <CompareRow label="Claim Settlement">
                {plans.map((plan) => (
                  <td key={plan._id} className="border-l border-slate-100 px-5 py-3.5 tabular-nums text-slate-700">
                    {plan.claimSettlementRatio != null
                      ? `${plan.claimSettlementRatio}%`
                      : "—"}
                  </td>
                ))}
              </CompareRow>

              {/* Features matrix */}
              {allFeatures.length > 0 && (
                <>
                  <tr className="bg-slate-50/80">
                    <td
                      colSpan={plans.length + 1}
                      className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      Included Benefits
                    </td>
                  </tr>
                  {allFeatures.map((feature) => (
                    <CompareRow key={feature} label={feature}>
                      {plans.map((plan) => {
                        const included = hasFeature(plan, feature);
                        return (
                          <td
                            key={plan._id}
                            className="border-l border-slate-100 px-5 py-3 text-center"
                          >
                            {included ? (
                              <span
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
                                aria-label="Included"
                              >
                                <Check className="h-4 w-4" strokeWidth={2.5} />
                              </span>
                            ) : (
                              <span
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400"
                                aria-label="Not included"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </CompareRow>
                  ))}
                </>
              )}

              {/* Exclusions */}
              {hasExclusions && (
                <CompareRow label="Exclusions">
                  {plans.map((plan) => (
                    <td
                      key={plan._id}
                      className="border-l border-slate-100 px-5 py-3.5 align-top text-xs text-slate-600"
                    >
                      {plan.exclusions?.length > 0 ? (
                        <ul className="list-disc space-y-1 pl-4">
                          {plan.exclusions.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-slate-400">None listed</span>
                      )}
                    </td>
                  ))}
                </CompareRow>
              )}

              {/* Action row */}
              <tr className="bg-slate-50/70">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Next step
                </td>
                {plans.map((plan) => (
                  <td
                    key={plan._id}
                    className="border-l border-slate-100 px-5 py-4"
                  >
                    <div className="flex flex-col gap-2">
                      <Button
                        className="w-full bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                        onClick={() => {
                          onOpenChange(false);
                          onApply(plan);
                        }}
                      >
                        Apply Now
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        onClick={() => {
                          onOpenChange(false);
                          onDetails(plan._id);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CompareRow({ label, children }) {
  return (
    <tr className="hover:bg-slate-50/50 transition-colors">
      <th
        scope="row"
        className="px-5 py-3.5 text-left font-medium text-slate-600 align-middle"
      >
        {label}
      </th>
      {children}
    </tr>
  );
}
