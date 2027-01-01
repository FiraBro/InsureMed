import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FiUser, FiMail, FiPhone, FiCalendar } from "react-icons/fi";

export default function PersonalStep({ formData, handleChange, errors = {} }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Personal Information
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Confirm the applicant&apos;s contact details for this policy.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="fullName" className="flex items-center gap-1 mb-2">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="fullName"
              placeholder="Abebe Kebede"
              value={formData.personal.fullName || ""}
              onChange={(e) =>
                handleChange("personal", "fullName", e.target.value)
              }
              aria-invalid={Boolean(errors.fullName)}
              className={`h-12 focus:ring-blue-400 border ${
                errors.fullName ? "border-red-400 bg-red-50/30" : "border-gray-200"
              }`}
              leftIcon={<FiUser className="text-gray-400" />}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                {errors.fullName}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="email" className="flex items-center gap-1 mb-2">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="example@email.com"
              value={formData.personal.email || ""}
              onChange={(e) =>
                handleChange("personal", "email", e.target.value)
              }
              aria-invalid={Boolean(errors.email)}
              className={`h-12 focus:ring-blue-400 border ${
                errors.email ? "border-red-400 bg-red-50/30" : "border-gray-200"
              }`}
              leftIcon={<FiMail className="text-gray-400" />}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                {errors.email}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <Label htmlFor="phone" className="flex items-center gap-1 mb-2">
              Phone Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="phone"
              placeholder="+2519XXXXXXXX"
              value={formData.personal.phone || ""}
              onChange={(e) =>
                handleChange("personal", "phone", e.target.value)
              }
              aria-invalid={Boolean(errors.phone)}
              className={`h-12 focus:ring-blue-400 border ${
                errors.phone ? "border-red-400 bg-red-50/30" : "border-gray-200"
              }`}
              leftIcon={<FiPhone className="text-gray-400" />}
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                {errors.phone}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="dob" className="mb-2 block">
              Date of Birth
            </Label>
            <Input
              id="dob"
              type="date"
              value={formData.personal.dob || ""}
              onChange={(e) => handleChange("personal", "dob", e.target.value)}
              className="h-12 focus:ring-blue-400 border border-gray-200"
              leftIcon={<FiCalendar className="text-gray-400" />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
