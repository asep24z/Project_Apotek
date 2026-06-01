"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { useAuthStore } from "@/store/authStore";

export const LoginPage = () => {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      Swal.fire({
        title: "Kredensial Tidak Lengkap",
        text: "Silakan masukkan email dan kata sandi Anda terlebih dahulu.",
        icon: "warning",
        confirmButtonText: "Baiklah",
        confirmButtonColor: "#E91E63",
      });
      return;
    }
    
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      login(email, "Pelanggan Setia");
      Swal.fire({
        title: "Masuk Berhasil!",
        text: "Selamat datang kembali di Apotek Kurnia. Semoga sehat selalu!",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        didClose: () => {
          router.push("/");
        }
      });
    }, 1500);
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
      confirmButtonColor: "#E91E63",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        window.open("https://wa.me/6282115686365?text=Halo%2520Apotek%2520Kurnia,%2520saya%2520lupa%2520kata%2520sandi%2520akun%2520saya", "_blank");
      }
    });
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login("google@user.com", "User Google");
      Swal.fire({
        title: "Masuk Berhasil!",
        text: "Anda berhasil masuk menggunakan Akun Google.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        didClose: () => {
          router.push("/");
        }
      });
    }, 1200);
  };

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen flex items-center justify-center p-6 relative select-none">
      {/* Background shape */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFE000]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#E91E63]/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Login Card */}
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
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-bold text-slate-500">
            <div className="flex justify-between items-center">
              <label className="uppercase">Kata Sandi</label>
              <Link href="#" onClick={handleForgotPassword} className="text-[#E91E63] hover:underline normal-case">Lupa Sandi?</Link>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-850 outline-none focus:border-[#E91E63] transition-colors"
            />
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 select-none">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-[#E91E63] rounded border-slate-300 focus:ring-[#E91E63]"
            />
            <label htmlFor="remember" className="cursor-pointer">Ingat saya di perangkat ini</label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
            ) : (
              "Masuk Sekarang"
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
          onClick={handleGoogleLogin}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          🌐 Masuk dengan Google
        </button>

        {/* Footer Link */}
        <p className="text-center text-xs font-bold text-slate-500">
          Belum punya akun?{" "}
          <Link href="/register" className="text-[#E91E63] hover:underline">
            Daftar Sekarang
          </Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
