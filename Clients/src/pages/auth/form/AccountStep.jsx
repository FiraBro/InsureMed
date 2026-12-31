import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getPasswordChecks } from "./registerValidation";

export default function AccountStep({
  formData,
  onChange,
  onBlur,
  errors = {},
  touched = {},
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
}) {
  const showError = (field) => Boolean(touched[field] && errors[field]);
  const passwordChecks = getPasswordChecks(formData.password);
  const inputErrorClass =
    "border-red-500 focus:border-red-500 focus:ring-red-500";
  const inputBaseClass =
    "h-12 border-gray-300 focus:border-gray-900 focus:ring-gray-900";

  return (
    <div className="space-y-4">
      {/* Full Name */}
      <div className="space-y-2">
        <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">
          Full Name *
        </Label>
        <Input
          id="fullName"
          name="fullName"
          value={formData.fullName}
          onChange={onChange}
          onBlur={onBlur}
          placeholder="John Doe"
          aria-invalid={showError("fullName")}
          className={`${inputBaseClass} ${showError("fullName") ? inputErrorClass : ""}`}
          required
        />
        {showError("fullName") && (
          <p className="text-xs text-red-600">{errors.fullName}</p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label
          htmlFor="register-email"
          className="text-sm font-medium text-gray-700"
        >
          Email Address *
        </Label>
        <Input
          id="register-email"
          name="email"
          type="email"
          value={formData.email}
          onChange={onChange}
          onBlur={onBlur}
          placeholder="name@company.com"
          aria-invalid={showError("email")}
          className={`${inputBaseClass} ${showError("email") ? inputErrorClass : ""}`}
          required
        />
        {showError("email") && (
          <p className="text-xs text-red-600">{errors.email}</p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-medium text-gray-700">
          Password *
        </Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={onChange}
            onBlur={onBlur}
            placeholder="Create a strong password"
            aria-invalid={showError("password")}
            className={`${inputBaseClass} pr-20 ${showError("password") ? inputErrorClass : ""}`}
            required
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute top-1/2 right-3 -translate-y-1/2 px-2 py-1 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? "Hide" : "Show"}
          </Button>
        </div>
        {showError("password") && (
          <p className="text-xs text-red-600">{errors.password}</p>
        )}
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
          {passwordChecks.map((rule) => (
            <span
              key={rule.key}
              className={`text-xs ${
                rule.valid
                  ? "text-emerald-600 font-medium"
                  : touched.password
                    ? "text-red-500"
                    : "text-gray-500"
              }`}
            >
              {rule.valid ? "✓" : "•"} {rule.label}
            </span>
          ))}
        </div>
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <Label
          htmlFor="passwordConfirm"
          className="text-sm font-medium text-gray-700"
        >
          Confirm Password *
        </Label>
        <div className="relative">
          <Input
            id="passwordConfirm"
            name="passwordConfirm"
            type={showConfirmPassword ? "text" : "password"}
            value={formData.passwordConfirm}
            onChange={onChange}
            onBlur={onBlur}
            placeholder="Confirm your password"
            aria-invalid={showError("passwordConfirm")}
            className={`${inputBaseClass} pr-20 ${showError("passwordConfirm") ? inputErrorClass : ""}`}
            required
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute top-1/2 right-3 -translate-y-1/2 px-2 py-1 text-gray-500 hover:text-gray-700"
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </Button>
        </div>
        {showError("passwordConfirm") && (
          <p className="text-xs text-red-600">{errors.passwordConfirm}</p>
        )}
      </div>
    </div>
  );
}
