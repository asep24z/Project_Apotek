"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";
import { 
  Phone, 
  Zap, 
  MapPin, 
  Search, 
  ShoppingCart, 
  Menu, 
  X, 
  Package, 
  LogOut, 
  LogIn,
  ShieldCheck
} from "lucide-react";

export const Navbar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  
  const [mounted, setMounted] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartAnimate, setCartAnimate] = useState(false);

  // Sync hydration
  useEffect(() => {
    setMounted(true);
    const q = searchParams.get("q");
    if (q) setSearchVal(q);
  }, [searchParams]);

  const items = useCartStore((state) => state.items);
  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  // Animate cart button when items count change
  useEffect(() => {
    if (cartCount > 0) {
      setCartAnimate(true);
      const timer = setTimeout(() => setCartAnimate(false), 300);
      return () => clearTimeout(timer);
    }
  }, [cartCount]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      router.push(`/cari?q=${encodeURIComponent(searchVal.trim())}`);
    } else {
      Swal.fire({
        title: "Pencarian Kosong",
        text: "Silakan masukkan kata kunci obat atau gejala penyakit terlebih dahulu.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#2A8F85",
      });
    }
  };

  const handleLogout = () => {
    Swal.fire({
      title: "Konfirmasi Keluar",
      text: "Apakah Anda yakin ingin keluar dari akun Apotek Kurnia?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2A8F85",
      cancelButtonColor: "#94A3B8",
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        Swal.fire({
          title: "Berhasil Keluar",
          text: "Anda telah keluar dari akun Apotek Kurnia.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-primary-light/60 shadow-sm transition-all duration-300">
      {/* Top Banner Ribbon */}
      <div className="bg-accent text-slate-900 text-[11px] font-bold py-2 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-850" />
              <span>WhatsApp CS: 0821-1568-6365</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-slate-900 fill-slate-900" />
              <span className="font-semibold text-slate-800">Antar Cepat 24 Menit Sampai!</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="opacity-90 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-800" />
              <span>Lokasi: <b>Purwakarta, Indonesia</b></span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 select-none group">
          <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform duration-300 flex-shrink-0 bg-white shadow-sm">
            <img 
              src="/logo.svg" 
              alt="Apotek Kurnia Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-sans font-black text-xl tracking-tight text-slate-800">
              Apotek<span className="text-primary"> Kurnia</span>
            </span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              Ramah, Cepat, Terpercaya
            </span>
          </div>
        </Link>

        {/* Global Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-lg bg-slate-50 border border-slate-200 rounded-xl p-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-light focus-within:bg-white transition-all duration-200"
        >
          <input
            type="text"
            suppressHydrationWarning
            placeholder="Cari obat, vitamin, alat kesehatan, atau suplemen..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 bg-transparent px-3 text-sm text-slate-700 placeholder-slate-400 outline-none font-medium"
          />
          <button
            type="submit"
            suppressHydrationWarning
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Cari</span>
          </button>
        </form>

        {/* Action Items */}
        <div className="flex items-center gap-3">
          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 mr-4">
            <Link
              href="/produk"
              className="text-slate-600 hover:text-primary font-bold text-sm transition-colors flex items-center gap-1.5"
            >
              <Package className="w-4 h-4" />
              <span>Katalog</span>
            </Link>
          </nav>

          {/* Cart Icon Button */}
          <Link
            href="/keranjang"
            className={`relative p-2.5 rounded-xl border border-slate-200 bg-white hover:border-primary hover:text-primary text-slate-600 flex items-center justify-center transition-all duration-200 ${
              cartAnimate ? "scale-110 border-primary bg-primary-light/50 text-primary" : ""
            }`}
            title="Keranjang Belanja"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-primary text-white font-extrabold text-[10px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-md animate-pulse">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Login/Register Button & Admin Panel Link */}
          {mounted && isLoggedIn ? (
            <div className="flex items-center gap-2.5">
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin/produk"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-sm border border-slate-700 hover:border-emerald-500"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Admin Panel</span>
                </Link>
              )}
              <span className="hidden md:inline text-xs font-bold text-slate-500 ml-1">
                Hi, <span className="text-primary">{user?.name || "User"}</span>
              </span>
              <button
                onClick={handleLogout}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4.5 py-2.5 rounded-xl transition-all items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Masuk</span>
            </Link>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl border border-slate-200 md:hidden text-slate-600 hover:bg-slate-50 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Row (Under header, only on mobile) */}
      <div className="px-4 pb-3 md:hidden">
        <form onSubmit={handleSearch} className="flex bg-slate-50 border border-slate-200 rounded-xl p-1.5">
          <input
            type="text"
            suppressHydrationWarning
            placeholder="Cari obat, vitamin, gejala penyakit..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 bg-transparent px-3 text-xs text-slate-700 placeholder-slate-400 outline-none font-medium"
          />
          <button type="submit" suppressHydrationWarning className="bg-primary text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
            <Search className="w-3 h-3" />
            <span>Cari</span>
          </button>
        </form>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 shadow-lg animate-fade-in">
          <Link
            href="/produk"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-primary-light/40 hover:text-primary text-slate-700 font-bold text-sm transition-all"
          >
            <Package className="w-4 h-4 text-primary" />
            <span>Katalog Obat</span>
          </Link>
          <Link
            href="/keranjang"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-primary-light/40 hover:text-primary text-slate-700 font-bold text-sm transition-all"
          >
            <ShoppingCart className="w-4 h-4 text-primary" />
            <span>Keranjang Belanja ({cartCount})</span>
          </Link>
          {user?.role === "ADMIN" && (
            <Link
              href="/admin/produk"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm transition-all shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Admin Panel (Kelola Produk)</span>
            </Link>
          )}
          <div className="h-px bg-slate-100 my-2"></div>
          {mounted && isLoggedIn ? (
            <div className="pt-1 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-600">
                Hi, <span className="text-primary">{user?.name || "User"}</span>
              </span>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition-all flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full text-center bg-primary hover:bg-primary-dark text-white font-bold text-sm py-3 rounded-xl shadow-md transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk / Daftar</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
