import { useQuery } from "@tanstack/react-query";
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

export default function PaymentStep({
  formData,
  handleChange,
  handleFileChange,
  plan,
}) {
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: adminService.getSettings,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const hasBankDetails =
    Boolean(settings?.bankAccountName?.trim()) &&
    Boolean(settings?.bankAccountNumber?.trim());

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="frequency" className="mb-2">
          Payment Frequency
        </Label>
        <Select
          value={formData.payment.frequency}
          onValueChange={(val) => handleChange("payment", "frequency", val)}
          className="border border-gray-200 hover:border-gray-300 focus:border-blue-400 focus:ring focus:ring-blue-200 rounded-lg"
        >
          <SelectTrigger className="h-11 border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-200">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-white border border-gray-200 rounded-lg shadow-md">
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bank Transfer Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6 space-y-4">
          <h4 className="font-semibold text-gray-900">Bank Transfer</h4>
          <p className="text-gray-600">
            Please transfer the total premium to the account below and upload a
            screenshot as proof.
          </p>
          <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-1">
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
                  <p>
                    <span className="font-semibold">Bank:</span>{" "}
                    {settings.bankName}
                  </p>
                )}
                <p>
                  <span className="font-semibold">Account Name:</span>{" "}
                  {settings.bankAccountName}
                </p>
                <p>
                  <span className="font-semibold">Account Number:</span>{" "}
                  {settings.bankAccountNumber}
                </p>
                {settings?.bankBranch && (
                  <p>
                    <span className="font-semibold">Branch:</span>{" "}
                    {settings.bankBranch}
                  </p>
                )}
              </>
            )}
            <p>
              <span className="font-semibold">Amount:</span> ETB {plan.premium}
            </p>
          </div>

          {/* Upload Transfer Receipt */}
          <div className="mt-4">
            <Label className="mb-2">Upload Transfer Screenshot</Label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) =>
                handleFileChange([
                  ...formData.files,
                  ...Array.from(e.target.files),
                ])
              }
            />
            {formData.files.length > 0 && (
              <div className="mt-2 space-y-1">
                {formData.files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm">{file.name}</span>
                    <span className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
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
