import { useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CircleHelp,
  CreditCard,
  RotateCcw,
  UserRound,
} from "lucide-react";

const emptyApplication = {
  person_age: "",
  person_income: "",
  person_home_ownership: "",
  person_emp_length: "",
  loan_intent: "",
  loan_grade: "",
  loan_amnt: "",
  loan_int_rate: "",
  loan_percent_income: "",
  cb_person_default_on_file: "",
  cb_person_cred_hist_length: "",
};

const homeOwnershipOptions = ["RENT", "OWN", "MORTGAGE", "OTHER"];
const loanIntentOptions = [
  "PERSONAL",
  "EDUCATION",
  "MEDICAL",
  "VENTURE",
  "HOMEIMPROVEMENT",
  "DEBTCONSOLIDATION",
];
const loanGradeOptions = ["A", "B", "C", "D", "E", "F", "G"];

function validateApplication(application) {
  const errors = {};
  const requiredKeys = Object.keys(emptyApplication);

  requiredKeys.forEach((key) => {
    if (application[key].trim() === "") {
      errors[key] = "This field is required.";
    }
  });

  const positiveFields = [
    ["person_age", "Age must be a positive whole number."],
    ["person_income", "Annual income must be greater than zero."],
    ["loan_amnt", "Loan amount must be greater than zero."],
  ];

  positiveFields.forEach(([key, message]) => {
    const value = Number(application[key]);
    if (application[key] !== "" && (!Number.isFinite(value) || value <= 0)) {
      errors[key] = message;
    }
  });

  if (
    application.person_age !== "" &&
    !Number.isInteger(Number(application.person_age))
  ) {
    errors.person_age = "Age must be a whole number.";
  }

  const nonNegativeFields = [
    ["person_emp_length", "Employment length cannot be negative."],
    ["loan_int_rate", "Interest rate cannot be negative."],
    ["loan_percent_income", "Loan-to-income ratio cannot be negative."],
    ["cb_person_cred_hist_length", "Credit history length cannot be negative."],
  ];

  nonNegativeFields.forEach(([key, message]) => {
    const value = Number(application[key]);
    if (application[key] !== "" && (!Number.isFinite(value) || value < 0)) {
      errors[key] = message;
    }
  });

  return errors;
}

function FormField({
  id,
  label,
  hint,
  error,
  children,
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-200">
          {label}
        </label>
        {hint && (
          <span className="text-xs text-slate-500" id={`${id}-hint`}>
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p className="text-xs text-rose-300" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function NumberField({
  name,
  label,
  value,
  onChange,
  error,
  min = "0",
  step = "any",
  placeholder,
  hint,
}) {
  return (
    <FormField
      id={name}
      label={label}
      hint={hint}
      error={error}
    >
      <input
        id={name}
        name={name}
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className={`field-control ${error ? "field-control-error" : ""}`}
      />
    </FormField>
  );
}

function SelectField({ name, label, value, options, onChange, error }) {
  return (
    <FormField id={name} label={label} error={error}>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`field-control ${error ? "field-control-error" : ""}`}
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((option) => (
          <option value={option.value || option} key={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
    </FormField>
  );
}

function FormSection({ icon: Icon, title, description, children }) {
  return (
    <section className="space-y-5">
      <div className="flex items-start gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-mint/15 bg-mint/5 text-mint">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>
      </div>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function LoanApplicationForm({
  onPredict,
  onReset,
  isSubmitting,
  apiReady,
}) {
  const [application, setApplication] = useState(emptyApplication);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setApplication((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateApplication(application);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await onPredict({
      person_age: Number(application.person_age),
      person_income: Number(application.person_income),
      person_home_ownership: application.person_home_ownership,
      person_emp_length: Number(application.person_emp_length),
      loan_intent: application.loan_intent,
      loan_grade: application.loan_grade,
      loan_amnt: Number(application.loan_amnt),
      loan_int_rate: Number(application.loan_int_rate),
      loan_percent_income: Number(application.loan_percent_income),
      cb_person_default_on_file: application.cb_person_default_on_file,
      cb_person_cred_hist_length: Number(
        application.cb_person_cred_hist_length,
      ),
    });
  }

  function handleReset() {
    setApplication({ ...emptyApplication });
    setErrors({});
    onReset();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <FormSection
        icon={UserRound}
        title="Personal information"
        description="A few details about the applicant and their current situation."
      >
        <NumberField
          name="person_age"
          label="Age"
          value={application.person_age}
          onChange={handleChange}
          error={errors.person_age}
          min="1"
          step="1"
          placeholder="e.g. 32"
        />
        <NumberField
          name="person_income"
          label="Annual income"
          value={application.person_income}
          onChange={handleChange}
          error={errors.person_income}
          min="0.01"
          step="0.01"
          placeholder="e.g. 68000"
          hint="USD"
        />
        <SelectField
          name="person_home_ownership"
          label="Home ownership"
          value={application.person_home_ownership}
          options={homeOwnershipOptions}
          onChange={handleChange}
          error={errors.person_home_ownership}
        />
        <NumberField
          name="person_emp_length"
          label="Employment length"
          value={application.person_emp_length}
          onChange={handleChange}
          error={errors.person_emp_length}
          step="0.1"
          placeholder="e.g. 4"
          hint="years"
        />
      </FormSection>

      <div className="h-px bg-line/70" />

      <FormSection
        icon={BriefcaseBusiness}
        title="Loan information"
        description="The purpose, requested amount, and terms of the loan."
      >
        <SelectField
          name="loan_intent"
          label="Loan intent"
          value={application.loan_intent}
          options={loanIntentOptions}
          onChange={handleChange}
          error={errors.loan_intent}
        />
        <SelectField
          name="loan_grade"
          label="Loan grade"
          value={application.loan_grade}
          options={loanGradeOptions}
          onChange={handleChange}
          error={errors.loan_grade}
        />
        <NumberField
          name="loan_amnt"
          label="Loan amount"
          value={application.loan_amnt}
          onChange={handleChange}
          error={errors.loan_amnt}
          min="0.01"
          step="0.01"
          placeholder="e.g. 15000"
          hint="USD"
        />
        <NumberField
          name="loan_int_rate"
          label="Interest rate"
          value={application.loan_int_rate}
          onChange={handleChange}
          error={errors.loan_int_rate}
          step="0.01"
          placeholder="e.g. 10.5"
          hint="%"
        />
        <NumberField
          name="loan_percent_income"
          label="Loan-to-income ratio"
          value={application.loan_percent_income}
          onChange={handleChange}
          error={errors.loan_percent_income}
          step="0.01"
          placeholder="e.g. 0.20"
          hint="decimal (20% = 0.20)"
        />
      </FormSection>

      <div className="h-px bg-line/70" />

      <FormSection
        icon={CreditCard}
        title="Credit history"
        description="Credit events and the length of the applicant's credit history."
      >
        <SelectField
          name="cb_person_default_on_file"
          label="Previous default on file"
          value={application.cb_person_default_on_file}
          options={[
            { value: "N", label: "No" },
            { value: "Y", label: "Yes" },
          ]}
          onChange={handleChange}
          error={errors.cb_person_default_on_file}
        />
        <NumberField
          name="cb_person_cred_hist_length"
          label="Credit history length"
          value={application.cb_person_cred_hist_length}
          onChange={handleChange}
          error={errors.cb_person_cred_hist_length}
          step="0.1"
          placeholder="e.g. 8"
          hint="years"
        />
      </FormSection>

      <div className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-3.5">
        <div className="flex items-start gap-2.5">
          <CircleHelp
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
          />
          <p className="text-xs leading-5 text-slate-400">
            Submit only information you are authorized to process. This
            assessment is a decision-support signal, not a lending decision.
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          disabled={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:bg-white/[0.03] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          Reset form
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !apiReady}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-mint px-5 text-sm font-semibold text-ink-950 transition hover:bg-[#84efd0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" />
              Analyzing application
            </>
          ) : (
            <>
              Predict credit risk
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
      {!apiReady && (
        <p className="text-right text-xs text-amber-200/80">
          Connect to the API and load the model before submitting.
        </p>
      )}
    </form>
  );
}
