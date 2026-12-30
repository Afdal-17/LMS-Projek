"use client";

import { useState } from "react";
import { certificateService } from "@/lib/certificateService";
import { getApiErrorMessage } from "@/lib/api";

interface VerifiedCert {
  verification_id: string;
  holder_name?: string | null;
  course?: string | null;
  issued_at?: string | null;
  expires_at?: string | null;
  status: string;
  revoked_reason?: string | null;
}

export default function VerifyCertificatePage() {
  const [verificationId, setVerificationId] = useState("");
  const [result, setResult] = useState<VerifiedCert | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationId.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await certificateService.verifyCertificate(verificationId.trim());
      setResult(res?.data ?? null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Sertifikat tidak ditemukan."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <div className="rounded-sm border border-border-default bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-brand-navy">Verifikasi Sertifikat</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Masukkan ID Verifikasi sertifikat untuk memeriksa keabsahan dan status berlaku.
        </p>

        <form onSubmit={handleVerify} className="mt-5 flex gap-2">
          <input
            type="text"
            value={verificationId}
            onChange={(e) => setVerificationId(e.target.value)}
            placeholder="Contoh: CERT-20261228-XXXXXXXX"
            className="h-10 flex-1 rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-10 rounded-sm bg-brand-navy px-4 text-sm font-medium text-white hover:bg-brand-sidebar disabled:opacity-50"
          >
            {loading ? "..." : "Verifikasi"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {result && (
          <dl className="mt-5 divide-y divide-border-default rounded-sm border border-border-default bg-[#F9FAFB] px-4 text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-text-secondary">ID Verifikasi</dt>
              <dd className="font-semibold text-text-primary">{result.verification_id}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-text-secondary">Pemegang</dt>
              <dd className="font-medium text-text-primary">{result.holder_name || "—"}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-text-secondary">Program / Kursus</dt>
              <dd className="text-text-primary">{result.course || "—"}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-text-secondary">Status</dt>
              <dd className="font-semibold uppercase text-brand-navy">{result.status}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-text-secondary">Diterbitkan</dt>
              <dd>{result.issued_at ? new Date(result.issued_at).toLocaleDateString("id-ID") : "—"}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-text-secondary">Berlaku Sampai</dt>
              <dd>{result.expires_at ? new Date(result.expires_at).toLocaleDateString("id-ID") : "—"}</dd>
            </div>
            {result.revoked_reason && (
              <div className="flex justify-between py-2.5">
                <dt className="text-text-secondary">Alasan Pencabutan</dt>
                <dd className="text-red-600">{result.revoked_reason}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </main>
  );
}
