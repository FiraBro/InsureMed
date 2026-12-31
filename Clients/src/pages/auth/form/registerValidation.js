export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=]).{8,}$/;

export const PHONE_REGEX = /^(?:\+251\d{9}|0[1-9]\d{8})$/;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isAdult(dateString) {
  if (!dateString) return false;
  const dob = new Date(dateString);
  if (Number.isNaN(dob.getTime())) return false;

  const today = new Date();
  const age = today.getFullYear() - dob.getFullYear();
  const monthCheck =
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());

  return age > 18 || (age === 18 && !monthCheck);
}

export function getPasswordChecks(password = "") {
  return [
    { key: "length", label: "8+ characters", valid: password.length >= 8 },
    { key: "lower", label: "Lowercase (a-z)", valid: /[a-z]/.test(password) },
    { key: "upper", label: "Uppercase (A-Z)", valid: /[A-Z]/.test(password) },
    { key: "number", label: "Number (0-9)", valid: /\d/.test(password) },
    {
      key: "special",
      label: "Special (!@#$%^&*()_+-=)",
      valid: /[!@#$%^&*()_+\-=]/.test(password),
    },
  ];
}

export function validateRegisterField(name, formData) {
  const value = formData[name];

  switch (name) {
    case "fullName":
      if (!value || !value.trim()) return "Full name is required";
      return "";
    case "email":
      if (!value || !value.trim()) return "Email address is required";
      if (!EMAIL_REGEX.test(value.trim())) return "Valid email is required";
      return "";
    case "password":
      if (!value) return "Password is required";
      if (!STRONG_PASSWORD_REGEX.test(value)) {
        return "Password must be at least 8 characters and include uppercase, lowercase, number, and special character (!@#$%^&*()_+-=)";
      }
      return "";
    case "passwordConfirm":
      if (!value) return "Password confirmation is required";
      if (value !== formData.password) return "Passwords do not match";
      return "";
    case "phone":
      if (!value || !value.trim()) return "Phone number is required";
      if (!PHONE_REGEX.test(value.trim())) {
        return "Invalid phone number. Use +2519xxxxxxxx or 09xxxxxxxx";
      }
      return "";
    case "dateOfBirth":
      if (!value) return "Date of birth is required";
      if (!isAdult(value)) return "You must be at least 18 years old";
      return "";
    default:
      return "";
  }
}

export const STEP_FIELDS = {
  0: ["fullName", "email", "password", "passwordConfirm"],
  1: ["phone", "dateOfBirth"],
  2: [],
};

export function validateRegisterStep(stepIndex, formData) {
  const fields = STEP_FIELDS[stepIndex] || [];
  const errors = {};
  for (const field of fields) {
    const error = validateRegisterField(field, formData);
    if (error) errors[field] = error;
  }
  return errors;
}

export function validateAllRegisterFields(formData) {
  const fields = [...STEP_FIELDS[0], ...STEP_FIELDS[1]];
  const errors = {};
  for (const field of fields) {
    const error = validateRegisterField(field, formData);
    if (error) errors[field] = error;
  }
  return errors;
}
