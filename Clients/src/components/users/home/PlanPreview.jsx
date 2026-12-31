import { motion } from "framer-motion";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { usePlans } from "@/hooks/usePlan";
import {
  Shield,
  Users,
  TrendingUp,
  Zap,
  CheckCircle,
  Clock,
  Building,
  UserCheck,
  GraduationCap,
  Briefcase,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  hover: {
    y: -6,
    transition: { type: "spring", stiffness: 300, damping: 20 },
  },
};

const getPlanColor = (colorScheme) => {
  const colors = {
    gold: {
      gradient: "from-amber-500 to-yellow-500",
      ink: "text-white",
    },
    silver: {
      gradient: "from-gray-400 to-gray-300",
      ink: "text-gray-900",
    },
    blue: {
      gradient: "from-blue-500 to-cyan-500",
      ink: "text-white",
    },
    green: {
      gradient: "from-emerald-500 to-green-500",
      ink: "text-white",
    },
    purple: {
      gradient: "from-purple-500 to-violet-500",
      ink: "text-white",
    },
    indigo: {
      gradient: "from-indigo-500 to-blue-500",
      ink: "text-white",
    },
    red: {
      gradient: "from-red-500 to-pink-500",
      ink: "text-white",
    },
    default: {
      gradient: "from-blue-600 to-indigo-700",
      ink: "text-white",
    },
  };
  return colors[colorScheme] || colors.default;
};

const getPlanIcon = (planType) => {
  switch ((planType || "").toLowerCase()) {
    case "corporate":
    case "group":
      return Building;
    case "senior":
      return UserCheck;
    case "student":
      return GraduationCap;
    case "family":
      return Users;
    case "business":
      return Briefcase;
    default:
      return Shield;
  }
};

const formatCoverage = (amount) => {
  if (amount == null || amount === "") return "Not specified";
  const numeric = Number(amount);
  return Number.isFinite(numeric)
    ? `ETB ${numeric.toLocaleString()}`
    : amount;
};

export default function PlansPreview() {
  const navigate = useNavigate();

  const { listPublic } = usePlans();
  const { data, isLoading, isError, refetch } = listPublic({ limit: 6 });

  const plans = Array.isArray(data) ? data : data?.data || [];

  const handleApply = (planId) => planId && navigate(`/dashboard/apply/${planId}`);
  const handleDetails = (planId) => planId && navigate(`/dashboard/plans/${planId}`);

  return (
    <section
      id="insurance-plans"
      className="scroll-mt-20 py-20 bg-gradient-to-b from-gray-50 to-white overflow-hidden"
    >
      <motion.div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={containerVariants}
      >
        {/* Header Section */}
        <div className="text-center mb-12">
          <motion.div
            variants={cardVariants}
            className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full mb-4"
          >
            <Shield className="w-5 h-5" />
            <span className="font-medium">Trusted Insurance Solutions</span>
          </motion.div>
          <motion.h2
            variants={cardVariants}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Popular Insurance Plans
          </motion.h2>
          <motion.p
            variants={cardVariants}
            className="text-lg text-gray-600 max-w-3xl mx-auto"
          >
            Explore our highly-rated coverage options.
          </motion.p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2].map((i) => (
              <Card key={i} className="border border-gray-200 p-6 space-y-5">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-12 w-12 rounded-xl" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-4/6" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <Skeleton className="h-9 w-1/2" />
                <div className="space-y-2">
                  <Skeleton className="h-11 w-full rounded-lg" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && isError && (
          <div className="rounded-2xl border border-red-100 bg-red-50/60 px-6 py-12 text-center">
            <p className="text-base font-medium text-red-700">
              We couldn&apos;t load insurance plans right now.
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Please check your connection and try again.
            </p>
            <Button
              variant="outline"
              onClick={() => refetch()}
              className="mt-5 border-red-200 bg-white text-red-700 hover:bg-red-50 cursor-pointer"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && plans.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
            <Shield className="mx-auto mb-3 h-10 w-10 text-gray-300" />
            <p className="text-base font-medium text-gray-700">
              No insurance plans are available yet.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Check back soon for newly published coverage options.
            </p>
          </div>
        )}

        {/* Plans Grid */}
        {!isLoading && !isError && plans.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {plans.map((plan) => {
                const PlanIcon = getPlanIcon(plan.planType);
                const planColor = getPlanColor(plan.colorScheme);
                const currencyLabel =
                  !plan.currency ||
                  plan.currency === "USD" ||
                  plan.currency === "ETB"
                    ? "ETB"
                    : plan.currency;

                return (
                  <motion.div
                    key={plan._id}
                    variants={cardVariants}
                    whileHover="hover"
                    className="h-full"
                  >
                    <Card className="relative border border-gray-200 bg-white shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden h-full flex flex-col">
                      {plan.isPopular && (
                        <div className="absolute top-4 right-4 z-10">
                          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 flex items-center gap-1 border-none shadow-sm">
                            <TrendingUp className="w-3 h-3" /> Most Popular
                          </Badge>
                        </div>
                      )}

                      <CardContent className="p-6 flex-grow">
                        <div className="flex items-start justify-between mb-6 pr-24">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${planColor.gradient} ${planColor.ink} shadow-sm`}
                            >
                              <PlanIcon className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-xl font-bold text-gray-900 leading-snug">
                                {plan.name}
                              </h3>
                              <p className="text-xs text-gray-500 uppercase tracking-wider mt-0.5">
                                {plan.category || plan.planType || "Standard Plan"}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                          <p className="text-gray-800 mb-2 line-clamp-2 text-sm font-medium">
                            Coverage: {formatCoverage(plan.coverageAmount)}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-gray-500" />
                              {plan.maxMembers
                                ? `${plan.maxMembers} ${plan.maxMembers === 1 ? "Member" : "Members"}`
                                : "Individual"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-gray-500" />
                              {plan.waitingPeriod || "No Wait"}
                            </span>
                          </div>
                        </div>

                        {plan.features?.length > 0 && (
                          <div className="mb-6">
                            <h4 className="font-semibold text-gray-900 mb-3 text-sm flex items-center gap-2">
                              <Zap className="w-4 h-4 text-blue-600" />
                              Key Benefits
                            </h4>
                            <ul className="space-y-2">
                              {plan.features.slice(0, 4).map((f, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2 text-sm"
                                >
                                  <CheckCircle className="mt-0.5 w-4 h-4 text-green-500 flex-shrink-0" />
                                  <span className="text-gray-700">{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="pt-4 border-t border-gray-100 flex items-baseline gap-1">
                          <span className="text-3xl font-bold tabular-nums text-gray-900">
                            {currencyLabel}{" "}
                            {Number(plan.premium || 0).toLocaleString()}
                          </span>
                          <span className="text-gray-500 text-sm">
                            /{plan.premiumFrequency || "month"}
                          </span>
                        </div>
                      </CardContent>

                      <CardFooter className="p-6 pt-0 flex flex-col gap-3">
                        <Button
                          className={`w-full bg-gradient-to-r ${planColor.gradient} ${planColor.ink} hover:brightness-110 transition-all py-5 text-base font-semibold cursor-pointer`}
                          onClick={() => handleApply(plan._id)}
                        >
                          Apply Now
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleDetails(plan._id)}
                        >
                          View Plan Details
                        </Button>
                      </CardFooter>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            <motion.div variants={cardVariants} className="text-center mt-12">
              <Button
                variant="outline"
                className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-10 py-6 text-base font-semibold transition-colors cursor-pointer"
                onClick={() => navigate("/dashboard/plans")}
              >
                Compare All Plans
              </Button>
            </motion.div>
          </>
        )}
      </motion.div>
    </section>
  );
}
