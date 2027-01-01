import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FiHeart } from "react-icons/fi";

export default function NomineeStep({
  formData,
  handleChange,
  errors = {},
  isRequired = false,
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Nominee Details
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {isRequired
            ? "A primary nominee is required for multi-member plans."
            : "Optionally designate a beneficiary for this policy."}
        </p>
      </div>

      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
        <div className="flex items-center">
          <FiHeart className="w-5 h-5 text-blue-600 mr-2 shrink-0" />
          <p className="text-sm text-blue-800">
            Add a nominee to receive benefits in case of unforeseen
            circumstances
          </p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="nomineeName" className="flex items-center gap-1 mb-2">
            Nominee Full Name
            {isRequired && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id="nomineeName"
            placeholder="Full name"
            value={formData.nominee.name || ""}
            onChange={(e) => handleChange("nominee", "name", e.target.value)}
            aria-invalid={Boolean(errors.nomineeName)}
            className={`h-12 focus:ring-blue-400 border ${
              errors.nomineeName
                ? "border-red-400 bg-red-50/30"
                : "border-gray-200"
            }`}
          />
          {errors.nomineeName && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.nomineeName}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="relationship" className="mb-2 block">
            Relationship
          </Label>
          <Select
            value={formData.nominee.relationship || ""}
            onValueChange={(val) =>
              handleChange("nominee", "relationship", val)
            }
          >
            <SelectTrigger id="relationship" className="h-12 border-gray-200">
              <SelectValue placeholder="Select relationship" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-100">
              <SelectItem value="spouse">Spouse</SelectItem>
              <SelectItem value="child">Child</SelectItem>
              <SelectItem value="parent">Parent</SelectItem>
              <SelectItem value="sibling">Sibling</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
