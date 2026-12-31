import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePolicies } from "@/hooks/usePolicy";
import { adminService } from "@/services/adminService";
import { useAuthStore } from "@/stores/authStore";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FiRefreshCw,
  FiSearch,
  FiUploadCloud,
  FiChevronLeft,
  FiChevronRight,
  FiCheckCircle,
  FiShield,
  FiInfo,
  FiAlertCircle,
} from "react-icons/fi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ALREADY_PAID_MESSAGE =
  "Your payment for this month has already been received. Your next renewal will be available after your current payment period expires.";

function addMonths(dateInput, months) {
  const base = new Date(dateInput);
  if (Number.isNaN(base.getTime())) return null;
  const targetMonth = base.getMonth() + months;
  const result = new Date(base);
  result.setDate(1);
  result.setMonth(targetMonth);
  const maxDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(base.getDate(), maxDay));
  return result;
}

function getRenewalStatus(policy) {
  if (policy?.renewalEligibility) {
    return policy.renewalEligibility;
  }

  const hasPending =
    policy?.status === "pending_renewal" ||
    policy?.renewalHistory?.some((r) => r.paymentStatus === "pending");

  const currentPeriodEnd = policy?.currentPeriodEnd
    ? new Date(policy.currentPeriodEnd)
    : addMonths(
        policy?.startDate || policy?.createdAt,
        1 + (policy?.renewalCount || 0)
      );

  if (hasPending) {
    return {
      eligible: false,
      reason: "pending_verification",
      message:
        "A renewal payment receipt for this period is already pending verification.",
      currentPeriodEnd,
    };
  }

  if (!["active", "expired"].includes(policy?.status)) {
    return {
      eligible: false,
      reason: "ineligible_status",
      message: "Policy not eligible for renewal",
      currentPeriodEnd,
    };
  }

  if (currentPeriodEnd && Date.now() < currentPeriodEnd.getTime()) {
    return {
      eligible: false,
      reason: "already_paid",
      message: ALREADY_PAID_MESSAGE,
      currentPeriodEnd,
    };
  }

  return {
    eligible: true,
    reason: "due",
    currentPeriodEnd,
  };
}

export default function MyPolicies() {
  const { useMyPolicies, renewPolicy } = usePolicies();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [renewalTarget, setRenewalTarget] = useState(null);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Debounce search to prevent flickering while typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const { data, isLoading, isFetching, refetch } = useMyPolicies({
    page,
    search: debouncedSearch,
    limit: 10,
  });

  // API response shape: { data: { applications: [...] } }
  const policies = data?.data?.applications || [];
  const meta = data?.data?.pagination || {
    total: data?.results || policies.length,
    totalPages: Math.ceil((data?.results || 0) / 10) || 1,
  };

  // Reset to page 1 only when debounced search actually changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  if (!isAuthenticated)
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <FiShield className="h-10 w-10 text-slate-300" />
        <p className="text-sm font-medium text-slate-500">
          Access Denied: Please Login
        </p>
      </div>
    );

  const headClass =
    "h-11 text-xs font-semibold uppercase tracking-wider text-slate-500";

  return (
    <div className="w-full space-y-6 px-4 py-8 md:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Policies
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and renew your active protections
          </p>
        </div>
        <div className="flex w-full gap-2 md:w-auto">
          <div className="relative flex-1 md:w-80">
            <FiSearch
              className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
                isFetching ? "text-blue-600" : "text-slate-400"
              }`}
            />
            <Input
              placeholder="Search by plan name or status..."
              aria-label="Search policies"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10 border-slate-300 bg-white pl-9 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => refetch()}
            aria-label="Refresh policies"
            className="h-10 w-10 border-slate-300 bg-white p-0 text-slate-600 hover:bg-slate-50"
          >
            <FiRefreshCw className={isFetching ? "animate-spin" : ""} />
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden rounded-xl border-slate-200 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow className="border-slate-200 hover:bg-slate-50">
              <TableHead className={`${headClass} pl-6`}>Policy</TableHead>
              <TableHead className={headClass}>Premium</TableHead>
              <TableHead className={headClass}>Status</TableHead>
              <TableHead className={`${headClass} pr-6 text-right`}>
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton rows={5} />
            ) : policies.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="h-56 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-500">
                    <FiSearch className="mb-2 h-6 w-6 text-slate-300" />
                    <p className="text-sm">
                      No policies found matching "{debouncedSearch}"
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              policies.map((policy) => (
                <TableRow
                  key={policy._id}
                  className="h-16 border-slate-100 transition-colors hover:bg-slate-50"
                >
                  <TableCell className="pl-6">
                    <div className="text-sm font-medium text-slate-900">
                      {policy.planId?.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      ID: {policy._id.slice(-8)} • Exp:{" "}
                      {new Date(policy.endDate).toLocaleDateString()}
                      {getRenewalStatus(policy).currentPeriodEnd && (
                        <>
                          {" "}
                          • Next Due:{" "}
                          {new Date(
                            getRenewalStatus(policy).currentPeriodEnd
                          ).toLocaleDateString()}
                        </>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-semibold tabular-nums text-slate-900">
                      ETB {policy.planId?.premium}
                    </div>
                    <div className="mt-0.5 text-xs capitalize text-slate-500">
                      {policy.planId?.premiumFrequency || "monthly"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className="rounded-full border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-700 shadow-none hover:bg-emerald-50">
                      {policy.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      onClick={() => setRenewalTarget(policy)}
                      className="h-9 bg-blue-600 px-5 text-sm text-white hover:bg-blue-700"
                    >
                      Renew
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <span className="text-sm text-slate-500">
            {meta.total || 0} Records Total
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              aria-label="Previous page"
              disabled={page === 1 || isLoading}
              onClick={() => setPage((p) => p - 1)}
              className="h-9 w-9 border-slate-300 bg-white p-0"
            >
              <FiChevronLeft />
            </Button>
            <Button
              variant="outline"
              aria-label="Next page"
              disabled={page >= (meta.totalPages || 1) || isLoading}
              onClick={() => setPage((p) => p + 1)}
              className="h-9 w-9 border-slate-300 bg-white p-0"
            >
              <FiChevronRight />
            </Button>
          </div>
        </div>
      </Card>

      <RenewalModal
        policy={renewalTarget}
        open={!!renewalTarget}
        onClose={() => setRenewalTarget(null)}
        mutation={renewPolicy}
      />
    </div>
  );
}

function RenewalModal({ policy, open, onClose, mutation }) {
  const [file, setFile] = useState(null);

  const {
    data: settings,
    isLoading: settingsLoading,
    refetch: refetchSettings,
  } = useQuery({
    queryKey: ["settings"],
    queryFn: adminService.getSettings,
    enabled: open,
    staleTime: 0,
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (open) {
      setFile(null);
      refetchSettings();
    }
  }, [open, policy?._id, refetchSettings]);

  if (!policy) return null;

  const eligibility = getRenewalStatus(policy);
  const canUploadReceipt = Boolean(eligibility?.eligible);
  const hasBankDetails =
    Boolean(settings?.bankAccountName?.trim()) &&
    Boolean(settings?.bankAccountNumber?.trim());

  const handleUpload = async () => {
    if (!file || !canUploadReceipt || !hasBankDetails) return;

    const formData = new FormData();
    formData.append("receipt", file);

    await mutation.mutateAsync({ id: policy._id, data: formData });
    onClose();
    setFile(null);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md overflow-hidden rounded-xl border-slate-200 bg-white p-0 shadow-xl">
        <div className="space-y-6 p-6">
          <DialogHeader className="space-y-1 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Secure Renewal
            </p>
            <DialogTitle className="text-xl font-semibold tracking-tight text-slate-900">
              {policy.planId?.name}
            </DialogTitle>
          </DialogHeader>

          {!canUploadReceipt ? (
            <div className="space-y-4">
              <div className="flex gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                <FiInfo className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                <div className="space-y-1.5">
                  <p className="font-medium leading-relaxed">
                    {eligibility?.message || ALREADY_PAID_MESSAGE}
                  </p>
                  {eligibility?.currentPeriodEnd && (
                    <p className="text-xs text-blue-700">
                      Current paid period expires on{" "}
                      <span className="font-semibold">
                        {new Date(
                          eligibility.currentPeriodEnd
                        ).toLocaleDateString()}
                      </span>
                      .
                    </p>
                  )}
                </div>
              </div>

              <Button
                variant="outline"
                onClick={onClose}
                className="h-11 w-full border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Close
              </Button>
            </div>
          ) : (
            <>
              {/* Bank details */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Bank Details
                </p>
                {settingsLoading ? (
                  <p className="text-sm text-slate-500">
                    Loading bank details...
                  </p>
                ) : !hasBankDetails ? (
                  <div className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>
                      Bank account details have not been configured by the
                      administrator yet. Please contact support before
                      uploading a receipt.
                    </p>
                  </div>
                ) : (
                  <dl className="space-y-2 text-sm">
                    {settings?.bankName && (
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Bank</dt>
                        <dd className="font-medium text-slate-900">
                          {settings.bankName}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Account Name</dt>
                      <dd className="font-medium text-slate-900">
                        {settings.bankAccountName}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Account #</dt>
                      <dd className="font-mono font-medium text-slate-900">
                        {settings.bankAccountNumber}
                      </dd>
                    </div>
                    {settings?.bankBranch && (
                      <div className="flex justify-between">
                        <dt className="text-slate-500">Branch</dt>
                        <dd className="font-medium text-slate-900">
                          {settings.bankBranch}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                      <dt className="font-medium text-slate-700">
                        Total Amount
                      </dt>
                      <dd className="text-lg font-semibold tabular-nums text-slate-900">
                        ETB {policy.planId?.premium ?? policy.premium}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>

              {/* Upload */}
              <label
                className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors focus-within:ring-2 focus-within:ring-blue-600/30 ${
                  file
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-slate-300 bg-white hover:border-blue-600 hover:bg-blue-50"
                }`}
              >
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files[0])}
                  accept="image/*,application/pdf"
                />
                {file ? (
                  <>
                    <FiCheckCircle className="mb-2 h-7 w-7 text-emerald-600" />
                    <p className="max-w-[240px] truncate text-sm font-medium text-emerald-700">
                      {file.name}
                    </p>
                  </>
                ) : (
                  <>
                    <FiUploadCloud className="mb-2 h-7 w-7 text-slate-400" />
                    <p className="text-sm font-medium text-slate-600">
                      Upload Transfer Receipt
                    </p>
                  </>
                )}
              </label>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleUpload}
                  disabled={!file || !hasBankDetails || mutation.isPending}
                  className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {mutation.isPending ? "Processing..." : "Submit Verification"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={onClose}
                  className="h-10 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                >
                  Cancel Request
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TableSkeleton({ rows }) {
  return [...Array(rows)].map((_, i) => (
    <TableRow key={i} className="h-16">
      <TableCell className="pl-6">
        <Skeleton className="mb-2 h-4 w-32" />
        <Skeleton className="h-3 w-48" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-16" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-6 w-20 rounded-full" />
      </TableCell>
      <TableCell className="pr-6 text-right">
        <Skeleton className="ml-auto h-9 w-24 rounded-md" />
      </TableCell>
    </TableRow>
  ));
}
