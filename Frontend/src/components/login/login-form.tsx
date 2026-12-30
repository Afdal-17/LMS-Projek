"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authService, resolveHomeRoute } from "@/lib/authService";
import { getApiErrorMessage } from "@/lib/api";
import { useRouter } from "next/navigation";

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
  resetTokenLabel: string;
  resetTokenPlaceholder: string;
  resetConfirmPasswordLabel: string;
  resetBackToLogin: string;
  resetHaveToken: string;
  resetSendRequest: string;
  resetSavePassword: string;
  resetSuccess: string;
};

export function LoginForm({ copy }: { copy: LoginFormCopy }) {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [noticeType, setNoticeType] = useState<"auth" | "reset" | "success" | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetMode, setResetMode] = useState<"none" | "request" | "confirm">("none");
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);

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

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setErrorMessage(null);
    setNoticeType(null);
    try {
      const res = await authService.login(data);
      const roles = res.data.user.roles || [];
      router.push(resolveHomeRoute(roles));
    } catch (err: unknown) {
      setErrorMessage(getApiErrorMessage(err, copy.authUnavailable));
      setNoticeType("auth");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setResetMessage(null);
    try {
      const res = await authService.forgotPassword(resetEmail.trim());
      setResetMessage(res?.data?.message || copy.resetInstructions);
      setResetMode("confirm");
    } catch (err: unknown) {
      setErrorMessage(getApiErrorMessage(err, copy.authUnavailable));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setResetMessage(null);
    try {
      await authService.resetPassword({
        email: resetEmail.trim(),
        token: resetToken.trim(),
        password: resetPassword,
        password_confirmation: resetPasswordConfirm,
      });
      setResetMode("none");
      setNoticeType("success");
      setResetMessage(copy.resetSuccess);
      setResetToken("");
      setResetPassword("");
      setResetPasswordConfirm("");
    } catch (err: unknown) {
      setErrorMessage(getApiErrorMessage(err, copy.authUnavailable));
    } finally {
      setLoading(false);
    }
  };

  if (resetMode !== "none") {
    return (
      <form key={`reset-form-${resetMode}`} className="space-y-4" onSubmit={resetMode === "request" ? handleRequestReset : handleConfirmReset}>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="reset-email">
            {copy.emailLabel}
          </label>
          <input
            id="reset-email"
            type="email"
            required
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder={copy.emailPlaceholder}
            className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-action-link focus:ring-2 focus:ring-surface-selected"
          />
        </div>

        {resetMode === "confirm" && (
          <>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="reset-token">
                {copy.resetTokenLabel}
              </label>
              <input
                id="reset-token"
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder={copy.resetTokenPlaceholder}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-action-link focus:ring-2 focus:ring-surface-selected"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="reset-password">
                {copy.passwordLabel} (Min. 8)
              </label>
              <input
                id="reset-password"
                type="password"
                required
                minLength={8}
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-action-link focus:ring-2 focus:ring-surface-selected"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-primary" htmlFor="reset-password-confirm">
                {copy.resetConfirmPasswordLabel}
              </label>
              <input
                id="reset-password-confirm"
                type="password"
                required
                minLength={8}
                value={resetPasswordConfirm}
                onChange={(e) => setResetPasswordConfirm(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-action-link focus:ring-2 focus:ring-surface-selected"
              />
            </div>
          </>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setResetMode("none");
              setErrorMessage(null);
            }}
            className="text-sm text-action-link hover:underline"
          >
            {copy.resetBackToLogin}
          </button>
          {resetMode === "request" ? (
            <button
              type="button"
              onClick={() => setResetMode("confirm")}
              className="text-sm text-text-secondary hover:underline"
            >
              {copy.resetHaveToken}
            </button>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-10 w-full rounded-sm border border-border-default bg-white text-sm font-medium text-brand-navy transition-colors hover:bg-surface-selected disabled:opacity-50"
        >
          {loading ? "..." : resetMode === "request" ? copy.resetSendRequest : copy.resetSavePassword}
        </button>

        {errorMessage && (
          <p className="border border-border-default bg-surface-selected px-3 py-2 text-sm text-red-600" role="status">
            {errorMessage}
          </p>
        )}
        {resetMessage && (
          <p className="border border-border-default bg-surface-selected px-3 py-2 text-sm text-brand-navy" role="status">
            {resetMessage}
          </p>
        )}
      </form>
    );
  }

  return (
    <form
      key="login-form"
      className="space-y-4"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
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
          onClick={() => {
            setNoticeType(null);
            setErrorMessage(null);
            setResetMode("request");
          }}
          type="button"
        >
          {copy.forgotPassword}
        </button>
      </div>

      <button
        className="h-10 w-full rounded-sm border border-border-default bg-white text-sm font-medium text-brand-navy transition-colors hover:bg-surface-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link disabled:opacity-50"
        type="submit"
        disabled={loading}
      >
        {loading ? "Signing in..." : copy.submit}
      </button>

      {noticeType && (
        <p
          aria-live="polite"
          className={`border border-border-default bg-surface-selected px-3 py-2 text-sm ${
            noticeType === "success" ? "text-brand-navy" : "text-red-600"
          }`}
          role="status"
        >
          {noticeType === "success"
            ? resetMessage
            : noticeType === "auth"
              ? (errorMessage || copy.authUnavailable)
              : copy.resetInstructions}
        </p>
      )}
    </form>
  );
}
