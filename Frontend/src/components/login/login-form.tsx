"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type LoginFormCopy = {
  emailLabel: string;
  emailPlaceholder: string;
  emailInvalid: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  passwordRequired: string;
  showPassword: string;
  hidePassword: string;
  forgotPassword: string;
  submit: string;
  authUnavailable: string;
  resetInstructions: string;
};

export function LoginForm({ copy }: { copy: LoginFormCopy }) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [noticeType, setNoticeType] = useState<"auth" | "reset" | null>(null);

  const schema = z.object({
    email: z.string().trim().email(copy.emailInvalid),
    password: z.string().min(1, copy.passwordRequired),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
  });

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={handleSubmit(() => setNoticeType("auth"))}
    >
      <div>
        <label
          className="mb-1.5 block text-xs font-medium text-text-secondary"
          htmlFor="work-email"
        >
          {copy.emailLabel}
        </label>
        <input
          {...register("email")}
          autoComplete="username"
          className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none transition-colors placeholder:text-gray-400 focus:border-action-link focus:ring-2 focus:ring-surface-selected"
          id="work-email"
          placeholder={copy.emailPlaceholder}
          type="email"
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-700" id="email-error">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-1.5 block text-xs font-medium text-text-secondary"
          htmlFor="work-password"
        >
          {copy.passwordLabel}
        </label>
        <div className="relative">
          <input
            {...register("password")}
            autoComplete="current-password"
            className="h-10 w-full rounded-sm border border-border-default bg-white px-3 pr-11 text-sm text-text-primary outline-none transition-colors placeholder:text-gray-400 focus:border-action-link focus:ring-2 focus:ring-surface-selected"
            id="work-password"
            placeholder={copy.passwordPlaceholder}
            type={passwordVisible ? "text" : "password"}
            aria-describedby={errors.password ? "password-error" : undefined}
            aria-invalid={Boolean(errors.password)}
          />
          <button
            aria-label={
              passwordVisible ? copy.hidePassword : copy.showPassword
            }
            aria-pressed={passwordVisible}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-text-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-action-link"
            onClick={() => setPasswordVisible((visible) => !visible)}
            type="button"
          >
            {passwordVisible ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs text-red-700" id="password-error">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          className="text-sm text-action-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          onClick={() => setNoticeType("reset")}
          type="button"
        >
          {copy.forgotPassword}
        </button>
      </div>

      <button
        className="h-10 w-full rounded-sm border border-border-default bg-white text-sm font-medium text-brand-navy transition-colors hover:bg-surface-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
        type="submit"
      >
        {copy.submit}
      </button>

      {noticeType && (
        <p
          aria-live="polite"
          className="border border-border-default bg-surface-selected px-3 py-2 text-sm text-brand-navy"
          role="status"
        >
          {noticeType === "auth"
            ? copy.authUnavailable
            : copy.resetInstructions}
        </p>
      )}
    </form>
  );
}
