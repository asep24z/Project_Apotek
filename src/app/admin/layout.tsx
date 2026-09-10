"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";
import {
  Package,
  Store,
  LogOut,
  ShieldCheck,
  AlertTriangle,
  Menu,
  X,
  PlusCircle,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isLoggedIn) {
        Swal.fire({
          icon: "warning",
          title: "Akses Dibatasi",
          text: "Silakan login menggunakan akun Administrator untuk mengakses halaman ini.",
          confirmButtonColor: "#2A8F85",
          confirmButtonText: "Ke Halaman Login",
        }).then(() => {
          router.push("/login?redirect=/admin/produk");
        });
      } else if (user?.role !== "ADMIN") {
        Swal.fire({
          icon: "error",
          title: "Akses Ditolak",
          text: "Akun Anda tidak memiliki otoritas Administrator. Hanya Admin Apotek yang dapat mengakses halaman ini.",
          confirmButtonColor: "#2A8F85",
          confirmButtonText: "Kembali ke Toko",
        }).then(() => {
          router.push("/");
        });
      }
    }
  }, [mounted, isLoggedIn, user, router]);

  const handleLogout = () => {
    Swal.fire({
      title: "Keluar dari Portal Admin?",
      text: "Anda akan keluar dari sesi administrator.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#94A3B8",
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        router.push("/login");
      }
    });
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  if (!isLoggedIn || user?.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-slate-200">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Memeriksa Otoritas...</h2>
          <p className="text-sm text-slate-600 mb-6">
            Halaman ini khusus untuk Administrator Apotek Kurnia. Anda akan dialihkan.
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Ke Beranda
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-primary text-white hover:bg-primary-dark transition-colors"
            >
              Login Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-200 border-r border-slate-800 shrink-0">
        {/* Sidebar Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
              Admin Portal
            </h1>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/60 inline-block mt-0.5">
              Apotek Kurnia
            </span>
          </div>
        </div>

        {/* Sidebar Admin User Info */}
        <div className="px-5 py-4 border-b border-slate-800/80 bg-slate-950/40">
          <div className="text-xs text-slate-400">Login sebagai:</div>
          <div className="font-bold text-sm text-white truncate">{user?.name || "Administrator"}</div>
          <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
        </div>

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5">
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Manajemen Katalog
          </div>
          <Link
            href="/admin/produk"
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 ${
              pathname.startsWith("/admin/produk")
                ? "bg-primary text-white shadow-md shadow-primary/20"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Katalog Obat & Stok</span>
          </Link>

          <div className="pt-4 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Akses Cepat
          </div>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
          >
            <Store className="w-4 h-4 text-emerald-400" />
            <span>Lihat Toko Publik</span>
            <span className="ml-auto text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">Tab Baru</span>
          </Link>
        </nav>

        {/* Sidebar Footer / Logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-300 hover:text-rose-300 border border-slate-700/60 font-semibold text-xs transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi Admin</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-3 border-b border-slate-800 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm leading-none">Admin Apotek Kurnia</div>
            <div className="text-[10px] text-emerald-400 font-medium">Portal Pengelola</div>
          </div>
        </div>
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="md:hidden bg-slate-900 text-slate-200 border-b border-slate-800 px-4 py-3 space-y-2">
          <div className="text-xs text-slate-400 pb-1 border-b border-slate-800">
            Login: <strong className="text-white">{user?.name}</strong> ({user?.email})
          </div>
          <Link
            href="/admin/produk"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-primary text-white font-semibold text-sm"
          >
            <Package className="w-4 h-4" />
            <span>Katalog Obat & Stok</span>
          </Link>
          <Link
            href="/"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 font-semibold text-sm"
          >
            <Store className="w-4 h-4" />
            <span>Lihat Toko Publik</span>
          </Link>
          <button
            onClick={() => {
              setMobileNavOpen(false);
              handleLogout();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-950/50 text-rose-300 text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi Admin</span>
          </button>
        </div>
      )}

      {/* Main Content View */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
