"use client";

import {
  ArrowUpRight,
  BookOpenCheck,
  Globe2,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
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
    authUnavailable:
      "Login belum terhubung ke layanan autentikasi perusahaan.",
    ssoUnavailable: "SSO perusahaan belum dikonfigurasi.",
    resetInstructions:
      "Hubungi tim IT perusahaan untuk bantuan mengatur ulang kata sandi.",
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
    authUnavailable: "Sign-in is not connected to company authentication yet.",
    ssoUnavailable: "Company SSO has not been configured.",
    resetInstructions:
      "Contact your company IT team for help resetting your password.",
    language: "Language",
  },
} as const;

type Locale = keyof typeof translations;

function LanguageFlag({ locale }: { locale: Locale }) {
  if (locale === "id") {
    return (
      <svg
        aria-hidden="true"
        className="h-3 w-[18px] shrink-0"
        viewBox="0 0 24 16"
      >
        <path d="M0 0h24v8H0z" fill="#CE1126" />
        <path d="M0 8h24v8H0z" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-[10px] w-5 shrink-0"
      viewBox="0 0 60 30"
    >
      <path d="M0 0h60v30H0z" fill="#012169" />
      <path
        d="m0 0 60 30M60 0 0 30"
        stroke="#fff"
        strokeWidth="6"
      />
      <path
        d="m0 0 60 30M60 0 0 30"
        stroke="#C8102E"
        strokeWidth="2.5"
      />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

export default function LoginPage() {
  const [locale, setLocale] = useState<Locale>("id");
  const copy = translations[locale];
  const [ssoNotice, setSsoNotice] = useState("");

  return (
    <main
      className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.55fr)_minmax(420px,1fr)]"
      lang={locale}
    >
      <section className="relative isolate flex min-h-[610px] flex-col overflow-hidden bg-brand-navy px-6 py-7 text-white sm:px-10 lg:min-h-screen lg:px-[7.3%] lg:py-9">
        <header className="intro-rise relative z-10 flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-sm bg-white text-brand-navy">
            <BookOpenCheck aria-hidden="true" className="size-5" />
          </span>
          <span className="text-sm font-semibold tracking-wide">
            {copy.brand}
          </span>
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
          <div
            aria-label={copy.language}
            className="intro-rise flex items-center gap-1"
            role="group"
          >
            <Globe2
              aria-hidden="true"
              className="mr-2 size-4 text-text-secondary"
            />
            {(["id", "en"] as const).map((option) => (
              <button
                aria-pressed={locale === option}
                className={`inline-flex min-w-10 items-center justify-center gap-1.5 border-b-2 px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link ${
                  locale === option
                    ? "border-brand-navy text-brand-navy"
                    : "border-transparent text-text-secondary hover:text-text-primary"
                }`}
                key={option}
                onClick={() => {
                  setLocale(option);
                  setSsoNotice("");
                }}
                type="button"
              >
                <LanguageFlag locale={option} />
                <span>{option.toUpperCase()}</span>
              </button>
            ))}
          </div>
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
              }}
            />

            <div className="my-5 flex items-center gap-3 text-xs text-text-secondary">
              <span className="h-px flex-1 bg-border-default" />
              <span>{copy.separator}</span>
              <span className="h-px flex-1 bg-border-default" />
            </div>

            <button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-brand-navy px-4 text-sm font-medium text-white transition-colors hover:bg-brand-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
              onClick={() => setSsoNotice(copy.ssoUnavailable)}
              type="button"
            >
              {copy.sso}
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
