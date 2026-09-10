"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { useAuthStore } from "@/store/authStore";
import { ArrowLeft } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export const LoginPage = () => {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      Swal.fire({
        title: "Kredensial Tidak Lengkap",
        text: "Silakan masukkan email dan kata sandi Anda terlebih dahulu.",
        icon: "warning",
        confirmButtonText: "Baiklah",
        confirmButtonColor: "#2A8F85",
      });
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk. Silakan cek kembali email dan kata sandi.");
      }

      login(data.token, data.user);
      Swal.fire({
        title: "Masuk Berhasil!",
        text: `Selamat datang kembali, ${data.user.name}! Semoga sehat selalu.`,
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        didClose: () => {
          const redirectUrl = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("redirect") : null;
          if (redirectUrl) {
            router.push(redirectUrl);
          } else if (data.user?.role === "ADMIN") {
            router.push("/admin/produk");
          } else {
            router.push("/");
          }
        },
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan";
      Swal.fire({
        title: "Gagal Masuk",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "Coba Lagi",
        confirmButtonColor: "#2A8F85",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    Swal.fire({
      title: "Lupa Kata Sandi?",
      text: "Silakan hubungi Customer Service kami di WhatsApp untuk melakukan reset kata sandi akun Anda secara aman.",
      icon: "info",
      showCancelButton: true,
      confirmButtonText: "Hubungi CS",
      cancelButtonText: "Batal",
      confirmButtonColor: "#2A8F85",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        window.open("https://wa.me/6282115686365?text=Halo%2520Apotek%2520Kurnia,%2520saya%2520lupa%2520kata%2520sandi%2520akun%2520saya", "_blank");
      }
    });
  };

  return (
    <div className="bg-[#F3FFFD] text-slate-800 min-h-screen flex items-center justify-center p-6 relative select-none">
      {/* Background shape */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Login Card */}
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
            <h2 className="text-xl font-black text-slate-900 leading-tight">Selamat Datang</h2>
            <p className="text-slate-500 text-xs font-semibold">Silakan masuk ke akun Apotek Kurnia Anda</p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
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
            <div className="flex justify-between items-center">
              <label className="uppercase">Kata Sandi</label>
              <Link href="#" onClick={handleForgotPassword} className="text-primary hover:underline normal-case">Lupa Sandi?</Link>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 select-none">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-primary rounded border-slate-300 focus:ring-primary"
            />
            <label htmlFor="remember" className="cursor-pointer">Ingat saya di perangkat ini</label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-sm py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
            ) : (
              "Masuk Sekarang"
            )}
          </button>
        </form>

        {/* Demo Quick Accounts */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
          <div className="font-bold text-slate-700 flex items-center justify-between">
            <span>Akun Demo untuk Pengujian:</span>
            <span className="text-[10px] text-slate-400 font-semibold">Klik untuk isi otomatis</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@apotekkurnia.com");
                setPassword("admin123");
              }}
              className="px-2.5 py-2 bg-slate-900 text-white rounded-lg font-bold text-left hover:bg-slate-800 transition-colors"
            >
              <div className="text-[10px] text-emerald-400">ROLE ADMIN</div>
              <div className="truncate text-[11px]">admin@apotekkurnia.com</div>
              <div className="text-[10px] text-slate-400">Pass: admin123</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("user@apotekkurnia.com");
                setPassword("password123");
              }}
              className="px-2.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg font-bold text-left hover:bg-slate-100 transition-colors"
            >
              <div className="text-[10px] text-primary">ROLE PELANGGAN</div>
              <div className="truncate text-[11px]">user@apotekkurnia.com</div>
              <div className="text-[10px] text-slate-400">Pass: password123</div>
            </button>
          </div>
        </div>

        {/* Footer Link */}
        <p className="text-center text-xs font-bold text-slate-500">
          Belum punya akun?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Daftar Sekarang
          </Link>
        </p>

      </div>
      </ScrollReveal>
    </div>
  );
};

export default LoginPage;
