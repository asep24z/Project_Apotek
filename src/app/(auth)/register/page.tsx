"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { ArrowLeft } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export const RegisterPage = () => {
  const router = useRouter();
  
  // Form fields state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !phone || !email || !password || !confirmPassword) {
      Swal.fire({
        title: "Kolom Pendaftaran Kosong",
        text: "Silakan isi semua kolom pendaftaran yang diminta.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#2A8F85",
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        title: "Konfirmasi Sandi Gagal",
        text: "Kata sandi konfirmasi tidak cocok dengan kata sandi utama.",
        icon: "error",
        confirmButtonText: "Periksa Kembali",
        confirmButtonColor: "#2A8F85",
      });
      return;
    }

    if (password.length < 6) {
      Swal.fire({
        title: "Kata Sandi Terlalu Pendek",
        text: "Kata sandi minimal harus terdiri dari 6 karakter.",
        icon: "warning",
        confirmButtonText: "Perbaiki",
        confirmButtonColor: "#2A8F85",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal melakukan pendaftaran.");
      }

      Swal.fire({
        title: "Pendaftaran Berhasil!",
        text: "Akun Anda sukses didaftarkan di Apotek Kurnia. Silakan masuk dengan akun baru Anda.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        didClose: () => {
          router.push("/login");
        },
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan";
      Swal.fire({
        title: "Pendaftaran Gagal",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "Periksa Kembali",
        confirmButtonColor: "#2A8F85",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F3FFFD] text-slate-800 min-h-screen flex items-center justify-center p-6 relative select-none">
      {/* Background shapes */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Register Card */}
      <ScrollReveal variant="scale-up" duration={500}>
      <div className="w-full max-w-md bg-white border border-slate-100 rounded-3xl p-8 shadow-xl relative z-10 space-y-6">
        
        {/* Back to Home Button */}
        <div>
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-primary transition-colors group"
          >
            <span className="w-7 h-7 rounded-full bg-slate-100 group-hover:bg-primary-light/50 flex items-center justify-center transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
            </span>
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform flex-shrink-0 bg-white">
              <img 
                src="/logo.svg" 
                alt="Apotek Kurnia Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-none text-left">
              <span className="font-sans font-black text-xl tracking-tight text-slate-850">
                Apotek<span className="text-primary"> Kurnia</span>
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                Ramah, Cepat, Terpercaya
              </span>
            </div>
          </Link>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 leading-tight">Buat Akun Baru</h2>
            <p className="text-slate-500 text-xs font-semibold">Nikmati tebus resep dan kirim 24 menit kilat</p>
          </div>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Nama Lengkap</label>
            <input
              type="text"
              placeholder="Contoh: Budi Gunawan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Nomor HP / WhatsApp</label>
            <input
              type="tel"
              placeholder="Contoh: 0821xxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Email Pengguna</label>
            <input
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Kata Sandi</label>
            <input
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Konfirmasi Kata Sandi</label>
            <input
              type="password"
              placeholder="Ulangi sandi"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-primary transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-sm py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
            ) : (
              "Daftar Akun Baru"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-xs font-bold text-slate-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Masuk Di Sini
          </Link>
        </p>

      </div>
      </ScrollReveal>
    </div>
  );
};

export default RegisterPage;
