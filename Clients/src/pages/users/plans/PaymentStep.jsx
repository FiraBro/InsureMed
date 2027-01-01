import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { adminService } from "@/services/adminService";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  FiCheck,
  FiCopy,
  FiFileText,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;

const FREQ_MONTHS = {
  monthly: 1,
  quarterly: 3,
  annually: 12,
  yearly: 12,
};

export default function PaymentStep({
  formData,
  handleChange,
  handleFileChange,
  onRemoveFile,
  plan,
}) {
  const [copied, setCopied] = useState(false);

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: adminService.getSettings,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const hasBankDetails =
    Boolean(settings?.bankAccountName?.trim()) &&
    Boolean(settings?.bankAccountNumber?.trim());

  const baseFreq = (plan?.premiumFrequency || "monthly").toLowerCase();
  const baseMonths = FREQ_MONTHS[baseFreq] || 1;
  const selectedMonths = FREQ_MONTHS[formData.payment.frequency] || 1;
  const monthlyRate = (Number(plan?.premium) || 0) / baseMonths;
  const payableAmount = Math.round(monthlyRate * selectedMonths * 100) / 100;

  const handleCopyAccount = async () => {
    if (!settings?.bankAccountNumber) return;
    try {
      await navigator.clipboard.writeText(settings.bankAccountNumber);
      setCopied(true);
      toast.success("Account number copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically");
    }
  };

  const handleReceiptFiles = (incoming) => {
    const valid = [];
    const rejected = [];

    Array.from(incoming || []).forEach((file) => {
      const validType =
        ALLOWED_MIME_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);
      if (!validType) {
        rejected.push(`${file.name} (unsupported format)`);
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejected.push(`${file.name} (exceeds 10 MB)`);
        return;
      }
      valid.push(file);
    });

    if (rejected.length > 0) {
      toast.error(`Skipped: ${rejected.join(", ")}`);
    }

    if (valid.length > 0) {
      const existingKeys = new Set(
        formData.files.map((f) => `${f.name}-${f.size}-${f.lastModified}`),
      );
      const uniqueNew = valid.filter(
        (f) => !existingKeys.has(`${f.name}-${f.size}-${f.lastModified}`),
      );
      if (uniqueNew.length > 0) {
        handleFileChange([...formData.files, ...uniqueNew]);
      }
    }
  };

  const handleRemove = (idx) => {
    if (onRemoveFile) {
      onRemoveFile(idx);
    } else {
      handleFileChange(formData.files.filter((_, i) => i !== idx));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Payment Details
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Select your billing cycle and attach proof of bank transfer.
        </p>
      </div>

      <div>
        <Label htmlFor="frequency" className="mb-2 block">
          Payment Frequency
        </Label>
        <Select
          value={formData.payment.frequency}
          onValueChange={(val) => handleChange("payment", "frequency", val)}
        >
          <SelectTrigger
            id="frequency"
            className="h-11 border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-white border border-gray-200 rounded-lg shadow-md">
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly (3 months)</SelectItem>
            <SelectItem value="yearly">Yearly (12 months)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bank Transfer Info */}
      <Card className="bg-blue-50/70 border-blue-200">
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h4 className="font-semibold text-gray-900">Bank Transfer</h4>
              <p className="text-sm text-gray-600 mt-0.5">
                Transfer the estimated amount below and upload your receipt.
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-blue-700">
                Estimated Total
              </p>
              <p className="text-2xl font-bold tabular-nums text-blue-900">
                ETB {payableAmount.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-blue-100 space-y-2 text-sm">
            {settingsLoading ? (
              <p className="text-sm text-gray-500">Loading bank details...</p>
            ) : !hasBankDetails ? (
              <p className="text-sm text-amber-700">
                Bank account details have not been configured by the
                administrator yet. Please contact support before transferring.
              </p>
            ) : (
              <>
                {settings?.bankName && (
                  <p className="flex justify-between gap-4">
                    <span className="text-gray-500">Bank</span>
                    <span className="font-semibold text-gray-900 text-right">
                      {settings.bankName}
                    </span>
                  </p>
                )}
                <p className="flex justify-between gap-4">
                  <span className="text-gray-500">Account Name</span>
                  <span className="font-semibold text-gray-900 text-right">
                    {settings.bankAccountName}
                  </span>
                </p>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-500">Account Number</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-gray-900">
                      {settings.bankAccountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      aria-label="Copy account number"
                      className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <FiCheck className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <FiCopy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
                {settings?.bankBranch && (
                  <p className="flex justify-between gap-4">
                    <span className="text-gray-500">Branch</span>
                    <span className="font-semibold text-gray-900 text-right">
                      {settings.bankBranch}
                    </span>
                  </p>
                )}
              </>
            )}
            <div className="border-t border-gray-100 pt-2 flex justify-between gap-4 text-xs text-gray-500">
              <span>
                Base plan rate: ETB {Number(plan?.premium || 0).toLocaleString()} /{" "}
                {plan?.premiumFrequency || "month"}
              </span>
              <span className="capitalize">
                Billing: {formData.payment.frequency}
              </span>
            </div>
          </div>

          {/* Upload Transfer Receipt */}
          <div>
            <Label className="mb-2 block">Upload Transfer Receipt</Label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-blue-200 bg-white px-4 py-6 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/40">
              <FiUploadCloud className="mb-2 h-7 w-7 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">
                Click to upload receipt screenshot or PDF
              </span>
              <span className="mt-1 text-xs text-gray-500">
                PDF, JPG, or PNG (Max 10 MB)
              </span>
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(e) => {
                  handleReceiptFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>

            {formData.files.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-medium text-gray-600">
                  Attached files ({formData.files.length})
                </p>
                {formData.files.map((file, idx) => (
                  <div
                    key={`${file.name}-${file.size}-${idx}`}
                    className="flex items-center justify-between gap-2 p-2.5 bg-white border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FiFileText className="h-4 w-4 text-blue-500 shrink-0" />
                      <span className="text-sm text-gray-800 truncate">
                        {file.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-gray-500 tabular-nums">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        aria-label={`Remove ${file.name}`}
                        className="rounded-md p-1 text-gray-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
