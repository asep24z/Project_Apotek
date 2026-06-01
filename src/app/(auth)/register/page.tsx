"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

export const RegisterPage = () => {
  const router = useRouter();
  
  // Form fields state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !phone || !email || !password || !confirmPassword) {
      Swal.fire({
        title: "Kolom Pendaftaran Kosong",
        text: "Silakan isi semua kolom pendaftaran yang diminta.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#E91E63",
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        title: "Konfirmasi Sandi Gagal",
        text: "Kata sandi konfirmasi tidak cocok dengan kata sandi utama.",
        icon: "error",
        confirmButtonText: "Periksa Kembali",
        confirmButtonColor: "#E91E63",
      });
      return;
    }

    if (password.length < 6) {
      Swal.fire({
        title: "Kata Sandi Terlalu Pendek",
        text: "Kata sandi minimal harus terdiri dari 6 karakter.",
        icon: "warning",
        confirmButtonText: "Perbaiki",
        confirmButtonColor: "#E91E63",
      });
      return;
    }

    setLoading(true);
    // Simulate registration API call
    setTimeout(() => {
      setLoading(false);
      Swal.fire({
        title: "Pendaftaran Berhasil!",
        text: "Akun Anda sukses didaftarkan di Apotek Kurnia. Silakan masuk dengan akun baru Anda.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
        didClose: () => {
          router.push("/login");
        }
      });
    }, 1500);
  };

  const handleGoogleRegister = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Swal.fire({
        title: "Registrasi Google Sukses!",
        text: "Akun Google Anda berhasil didaftarkan di Apotek Kurnia.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        didClose: () => {
          router.push("/login");
        }
      });
    }, 1200);
  };

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen flex items-center justify-center p-6 relative select-none">
      {/* Background shapes */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFE000]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#E91E63]/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Register Card */}
      <div className="w-full max-w-md bg-white border border-slate-100 rounded-3xl p-8 shadow-xl relative z-10 space-y-6">
        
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
                Apotek<span className="text-[#E91E63]"> Kurnia</span>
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
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Nomor HP / WhatsApp</label>
            <input
              type="tel"
              placeholder="Contoh: 0821xxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Email Pengguna</label>
            <input
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Kata Sandi</label>
            <input
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <label className="uppercase">Konfirmasi Kata Sandi</label>
            <input
              type="password"
              placeholder="Ulangi sandi"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
            ) : (
              "Daftar Akun Baru"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center justify-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          <div className="h-px bg-slate-200 flex-1"></div>
          <span>atau</span>
          <div className="h-px bg-slate-200 flex-1"></div>
        </div>

        {/* Social logins */}
        <button
          onClick={handleGoogleRegister}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          🌐 Daftar dengan Google
        </button>

        {/* Footer Link */}
        <p className="text-center text-xs font-bold text-slate-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-[#E91E63] hover:underline">
            Masuk Di Sini
          </Link>
        </p>

      </div>
    </div>
  );
};

export default RegisterPage;
