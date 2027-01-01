import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FiCheckCircle, FiEdit2, FiFileText } from "react-icons/fi";

const FREQ_MONTHS = {
  monthly: 1,
  quarterly: 3,
  annually: 12,
  yearly: 12,
};

function SectionCard({ title, onEdit, children }) {
  return (
    <Card className="border-slate-200 shadow-none">
      <CardContent className="pt-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold text-gray-900">{title}</h4>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              <FiEdit2 className="h-3 w-3" /> Edit
            </button>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export default function ReviewStep({
  formData,
  setFormData,
  policyDates,
  plan,
  goToStep,
}) {
  const [termsOpen, setTermsOpen] = useState(false);

  const baseFreq = (plan?.premiumFrequency || "monthly").toLowerCase();
  const baseMonths = FREQ_MONTHS[baseFreq] || 1;
  const selectedMonths = FREQ_MONTHS[formData.payment.frequency] || 1;
  const estimatedTotal =
    Math.round(((Number(plan?.premium) || 0) / baseMonths) * selectedMonths * 100) /
    100;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Review & Confirm
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Double-check your details before submitting your application.
        </p>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg">
        <div className="flex items-center">
          <FiCheckCircle className="w-5 h-5 text-emerald-600 mr-2 shrink-0" />
          <p className="text-sm text-emerald-800">
            Review all information below. You can click Edit on any section to
            make changes.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <SectionCard title="Plan & Payment" onEdit={() => goToStep?.(4)}>
          <div className="space-y-2 text-sm">
            {plan && (
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Selected Plan</span>
                <span className="font-semibold text-gray-900 text-right">
                  {plan.name}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Billing Cycle</span>
              <span className="font-medium capitalize text-gray-900">
                {formData.payment.frequency}
              </span>
            </div>
            {plan && (
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Estimated Total</span>
                <span className="font-semibold tabular-nums text-emerald-700">
                  ETB {estimatedTotal.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-4 pt-2 border-t border-slate-100">
              <span className="text-gray-500">Start Date</span>
              <span className="text-gray-900">
                {new Date(policyDates.startDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">End Date</span>
              <span className="text-gray-900">
                {new Date(policyDates.endDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Personal Info" onEdit={() => goToStep?.(0)}>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Full Name</span>
              <span className="font-medium text-gray-900 text-right">
                {formData.personal.fullName || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Email</span>
              <span className="font-medium text-gray-900 text-right break-all">
                {formData.personal.email || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Phone</span>
              <span className="font-medium text-gray-900 text-right">
                {formData.personal.phone || "—"}
              </span>
            </div>
            {formData.personal.dob && (
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Date of Birth</span>
                <span className="font-medium text-gray-900 text-right">
                  {formData.personal.dob}
                </span>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Nominee Information" onEdit={() => goToStep?.(1)}>
          {formData.nominee.name ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Name</span>
                <span className="font-medium text-gray-900 text-right">
                  {formData.nominee.name}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Relationship</span>
                <span className="font-medium capitalize text-gray-900 text-right">
                  {formData.nominee.relationship || "—"}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">No nominee added.</p>
          )}
        </SectionCard>

        <SectionCard title="Medical History" onEdit={() => goToStep?.(2)}>
          {formData.medical.history?.trim() ? (
            <p className="text-sm text-gray-700 whitespace-pre-wrap line-clamp-4">
              {formData.medical.history}
            </p>
          ) : (
            <p className="text-sm text-gray-400">
              No pre-existing conditions declared.
            </p>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title={`Attached Documents & Receipts (${formData.files.length})`}
        onEdit={() => goToStep?.(3)}
      >
        {formData.files.length > 0 ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {formData.files.map((file, idx) => (
              <li
                key={`${file.name}-${file.size}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FiFileText className="h-4 w-4 shrink-0 text-blue-500" />
                  <span className="truncate text-gray-800">{file.name}</span>
                </span>
                <span className="shrink-0 text-xs text-gray-500 tabular-nums">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-amber-700">
            No files attached yet. Remember to upload supporting documents or
            your bank transfer receipt if required.
          </p>
        )}
      </SectionCard>

      <div className="pt-4 border-t border-gray-200">
        <div className="flex items-start space-x-3">
          <Checkbox
            id="terms"
            checked={Boolean(formData.agree)}
            onCheckedChange={(val) =>
              setFormData((prev) => ({ ...prev, agree: Boolean(val) }))
            }
            className="mt-1"
          />
          <Label
            htmlFor="terms"
            className="text-sm leading-relaxed cursor-pointer font-normal text-gray-700"
          >
            I agree to the{" "}
            <button
              type="button"
              onClick={() => setTermsOpen(true)}
              className="font-medium text-blue-600 hover:underline cursor-pointer"
            >
              Terms and Conditions
            </button>{" "}
            and confirm that all provided information is accurate to the best of
            my knowledge.
          </Label>
        </div>
      </div>

      <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
        <DialogContent className="max-w-lg bg-white rounded-2xl">
          <DialogHeader className="pr-8">
            <DialogTitle>Terms and Conditions</DialogTitle>
            <DialogDescription>
              Summary of policy application terms
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-gray-600 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
            <p>
              1. <strong>Accuracy of information:</strong> All personal, nominee,
              and medical details submitted in this application must be truthful
              and complete. False or omitted information may affect claim
              eligibility.
            </p>
            <p>
              2. <strong>Review & activation:</strong> Submitting an application
              does not immediately activate coverage. Your policy becomes active
              only after administrative verification of your documents and
              payment receipt.
            </p>
            <p>
              3. <strong>Billing & renewals:</strong> Premiums follow the
              selected billing cycle. Monthly renewal receipts are submitted
              after each active payment period concludes.
            </p>
            <p>
              4. <strong>Privacy:</strong> Uploaded medical and identification
              documents are used strictly for underwriting, policy issuance, and
              claims verification.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
