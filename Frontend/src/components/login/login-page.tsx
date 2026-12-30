"use client";

import {
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import type { EmployeeLocale } from "@/lib/employee-locale";
import { authService, resolveHomeRoute } from "@/lib/authService";
import { LearningMascot } from "./learning-mascot";
import { LoginForm } from "./login-form";

const translations = {
  id: {
    brand: "Corporate LMS",
    headline: "Pelatihan kerja,\ndi satu tempat.",
    introduction:
      "Akses pelatihan, SOP, dan jalur pengembangan yang sesuai dengan peran Anda.",
    secureAccess: "Akses aman dengan akun perusahaan",
    signInHeading: "Masuk",
    signInDescription: "Gunakan akun perusahaan Anda.",
    emailLabel: "Email kerja",
    emailPlaceholder: "nama@perusahaan.com",
    emailInvalid: "Masukkan alamat email yang valid.",
    passwordLabel: "Kata sandi",
    passwordPlaceholder: "Masukkan kata sandi",
    passwordRequired: "Kata sandi wajib diisi.",
    showPassword: "Tampilkan kata sandi",
    hidePassword: "Sembunyikan kata sandi",
    forgotPassword: "Lupa kata sandi?",
    submit: "Masuk",
    separator: "atau",
    sso: "Masuk dengan SSO perusahaan",
    ssoWithProvider: (name: string) => `Masuk dengan ${name}`,
    authUnavailable:
      "Login belum terhubung ke layanan autentikasi perusahaan.",
    ssoUnavailable: "SSO perusahaan belum dikonfigurasi oleh Superadmin (Sistem → SSO Perusahaan).",
    ssoErrors: {
      not_configured: "SSO perusahaan belum dikonfigurasi atau belum diaktifkan.",
      idp_denied: "Autentikasi SSO dibatalkan oleh penyedia identitas.",
      invalid_state: "Sesi SSO tidak valid atau kedaluwarsa. Silakan coba lagi.",
      token_exchange_failed: "Gagal menukar kode otorisasi SSO dengan token.",
      userinfo_failed: "Gagal mengambil profil pengguna dari penyedia SSO.",
      email_missing: "Penyedia SSO tidak mengembalikan alamat email pengguna.",
      user_not_found: "Akun LMS dengan email SSO tersebut tidak ditemukan.",
      account_inactive: "Akun Anda tidak aktif. Hubungi admin perusahaan.",
    } as Record<string, string>,
    ssoCompleting: "Menyelesaikan proses masuk SSO...",
    resetInstructions:
      "Hubungi tim IT perusahaan untuk bantuan mengatur ulang kata sandi.",
    resetTokenLabel: "Token Reset",
    resetTokenPlaceholder: "Masukkan token reset",
    resetConfirmPasswordLabel: "Konfirmasi Kata Sandi",
    resetBackToLogin: "Kembali ke masuk",
    resetHaveToken: "Sudah punya token?",
    resetSendRequest: "Kirim Permintaan Reset",
    resetSavePassword: "Simpan Password Baru",
    resetSuccess: "Password berhasil diperbarui. Silakan masuk dengan password baru.",
    language: "Bahasa",
  },
  en: {
    brand: "Corporate LMS",
    headline: "Training for work,\nin one place.",
    introduction: "Find training, SOPs, and development paths for your role.",
    secureAccess: "Secure access with your company account",
    signInHeading: "Sign in",
    signInDescription: "Use your company account.",
    emailLabel: "Work email",
    emailPlaceholder: "name@company.com",
    emailInvalid: "Enter a valid email address.",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    passwordRequired: "Password is required.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    forgotPassword: "Forgot password?",
    submit: "Sign in",
    separator: "or",
    sso: "Sign in with company SSO",
    ssoWithProvider: (name: string) => `Sign in with ${name}`,
    authUnavailable: "Sign-in is not connected to company authentication yet.",
    ssoUnavailable: "Company SSO has not been configured by Superadmin (System → Company SSO).",
    ssoErrors: {
      not_configured: "Company SSO is not configured or enabled yet.",
      idp_denied: "SSO authentication was cancelled by the identity provider.",
      invalid_state: "Invalid or expired SSO state. Please try again.",
      token_exchange_failed: "Failed to exchange SSO authorization code for a token.",
      userinfo_failed: "Failed to fetch user profile from the SSO provider.",
      email_missing: "The SSO provider did not return an email address.",
      user_not_found: "No LMS account matched that SSO email address.",
      account_inactive: "Your account is inactive. Contact your administrator.",
    } as Record<string, string>,
    ssoCompleting: "Completing SSO sign-in...",
    resetInstructions:
      "Contact your company IT team for help resetting your password.",
    resetTokenLabel: "Reset Token",
    resetTokenPlaceholder: "Enter reset token",
    resetConfirmPasswordLabel: "Confirm Password",
    resetBackToLogin: "Back to sign in",
    resetHaveToken: "Already have a token?",
    resetSendRequest: "Send Reset Request",
    resetSavePassword: "Save New Password",
    resetSuccess: "Password updated successfully. Please sign in with your new password.",
    language: "Language",
  },
} as const;

export default function LoginPage() {
  const router = useRouter();
  const [locale, setLocale] = useState<EmployeeLocale>("id");
  const copy = translations[locale];
  const [ssoNotice, setSsoNotice] = useState("");
  const [ssoStatus, setSsoStatus] = useState<{
    enabled: boolean;
    configured: boolean;
    provider_name: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    authService
      .getSsoStatus()
      .then((status) => {
        if (active) setSsoStatus(status);
      })
      .catch(() => {
        // Biarkan tombol SSO fallback ke pesan belum dikonfigurasi
      });

    const params = new URLSearchParams(window.location.search);
    const ssoOutcome = params.get("sso");
    const ssoError = params.get("sso_error");

    if (ssoOutcome === "success") {
      setSsoNotice(copy.ssoCompleting);
      authService
        .getCurrentUser()
        .then((user) => {
          router.push(resolveHomeRoute(user.roles || []));
        })
        .catch(() => {
          setSsoNotice(copy.authUnavailable);
        });
    } else if (ssoError) {
      setSsoNotice(copy.ssoErrors[ssoError] ?? copy.ssoUnavailable);
    }

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSsoClick = () => {
    if (ssoStatus?.enabled && ssoStatus?.configured) {
      window.location.href = authService.getSsoRedirectUrl();
      return;
    }
    setSsoNotice(copy.ssoUnavailable);
  };

  return (
    <main
      className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.55fr)_minmax(420px,1fr)]"
      lang={locale}
    >
      <section className="relative isolate flex min-h-[610px] flex-col overflow-hidden bg-brand-navy px-6 py-7 text-white sm:px-10 lg:min-h-screen lg:px-[7.3%] lg:py-9">
        {/* Foto latar panel kiri (ditambahkan sesuai desain login) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "url('/Login.jpg')",
            backgroundPosition: "center",
            backgroundSize: "cover",
            opacity: 0.3,
          }}
        />

        <header className="intro-rise relative z-10 flex items-center">
          <img
            alt={copy.brand}
            className="h-16 w-auto"
            height={200}
            src="/Sidebar.svg"
            width={600}
          />
        </header>

        <div className="relative z-10 mx-auto grid w-full max-w-[760px] flex-1 items-center gap-6 py-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(245px,0.9fr)] lg:gap-5">
          <div className="text-center lg:text-left">
            <h1 className="intro-rise intro-delay-1 whitespace-pre-line text-[clamp(2rem,4vw,2.7rem)] font-semibold leading-[1.14] tracking-[-0.03em]">
              {copy.headline}
            </h1>
            <p className="intro-rise intro-delay-2 mx-auto mt-4 max-w-md text-sm leading-6 text-[#D6E4F6] sm:text-base lg:mx-0">
              {copy.introduction}
            </p>
          </div>

          <div className="flex items-center justify-center">
            <div className="animate-mascot-float h-[230px] w-[270px] sm:h-[270px] sm:w-[310px]">
              <div className="intro-rise intro-delay-3 h-full w-full">
                <LearningMascot />
              </div>
            </div>
          </div>
        </div>

        <footer className="relative z-10 flex items-center gap-2 text-xs text-[#D6E4F6]">
          <ShieldCheck aria-hidden="true" className="size-4" />
          {copy.secureAccess}
        </footer>
      </section>

      <section className="relative flex min-h-[620px] flex-col px-6 py-6 sm:px-10 lg:min-h-screen lg:px-12">
        <div className="flex justify-end">
          <LanguageSwitcher
            ariaLabel={copy.language}
            className="intro-rise gap-1"
            locale={locale}
            onLocaleChange={(nextLocale) => {
              setLocale(nextLocale);
              setSsoNotice("");
            }}
            showGlobe
          />
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="intro-rise intro-delay-1 w-full max-w-[360px] border border-border-default px-6 py-7 sm:px-7">
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-semibold leading-8 text-text-primary">
                {copy.signInHeading}
              </h2>
              <p className="mt-2 text-sm text-text-secondary">
                {copy.signInDescription}
              </p>
            </div>

            <LoginForm
              copy={{
                emailLabel: copy.emailLabel,
                emailPlaceholder: copy.emailPlaceholder,
                emailInvalid: copy.emailInvalid,
                passwordLabel: copy.passwordLabel,
                passwordPlaceholder: copy.passwordPlaceholder,
                passwordRequired: copy.passwordRequired,
                showPassword: copy.showPassword,
                hidePassword: copy.hidePassword,
                forgotPassword: copy.forgotPassword,
                submit: copy.submit,
                authUnavailable: copy.authUnavailable,
                resetInstructions: copy.resetInstructions,
                resetTokenLabel: copy.resetTokenLabel,
                resetTokenPlaceholder: copy.resetTokenPlaceholder,
                resetConfirmPasswordLabel: copy.resetConfirmPasswordLabel,
                resetBackToLogin: copy.resetBackToLogin,
                resetHaveToken: copy.resetHaveToken,
                resetSendRequest: copy.resetSendRequest,
                resetSavePassword: copy.resetSavePassword,
                resetSuccess: copy.resetSuccess,
              }}
            />

            <div className="my-5 flex items-center gap-3 text-xs text-text-secondary">
              <span className="h-px flex-1 bg-border-default" />
              <span>{copy.separator}</span>
              <span className="h-px flex-1 bg-border-default" />
            </div>

            <button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-brand-navy px-4 text-sm font-medium text-white transition-colors hover:bg-brand-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
              onClick={handleSsoClick}
              type="button"
            >
              {ssoStatus?.enabled && ssoStatus?.configured && ssoStatus.provider_name
                ? copy.ssoWithProvider(ssoStatus.provider_name)
                : copy.sso}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </button>

            {ssoNotice && (
              <p
                aria-live="polite"
                className="mt-3 border border-border-default bg-surface-selected px-3 py-2 text-sm text-brand-navy"
                role="status"
              >
                {ssoNotice}
              </p>
            )}
          </div>
        </div>

        <footer className="text-center text-xs text-text-secondary">
          Corporate LMS
        </footer>
      </section>
    </main>
  );
}
