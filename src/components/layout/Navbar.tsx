"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";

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
        confirmButtonColor: "#E91E63",
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-pink-50 shadow-sm">
      {/* Top Banner Ribbon - Yellow brand color with black text */}
      <div className="bg-[#FFE000] text-slate-900 text-[11px] font-bold py-2 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              📞 <span>WhatsApp CS: 0821-1568-6365</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1">
              ⚡ <span className="font-semibold text-slate-800">Antar Cepat 24 Menit Sampai!</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="opacity-90">📍 Lokasi: <b>Purwakarta, Indonesia</b></span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 select-none group">
          <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform flex-shrink-0 bg-white">
            <img 
              src="/logo.svg" 
              alt="Apotek Kurnia Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-sans font-black text-xl tracking-tight text-slate-800">
              Apotek<span className="text-[#E91E63]"> Kurnia</span>
            </span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              Ramah, Cepat, Terpercaya
            </span>
          </div>
        </Link>

        {/* Global Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-lg bg-slate-50 border border-slate-200 rounded-xl p-1.5 focus-within:border-[#E91E63] focus-within:ring-2 focus-within:ring-pink-100 focus-within:bg-white transition-all duration-200"
        >
          <input
            type="text"
            placeholder="Cari obat, vitamin, alat kesehatan, atau suplemen..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 bg-transparent px-3 text-sm text-slate-700 placeholder-slate-400 outline-none font-medium"
          />
          <button
            type="submit"
            className="bg-[#E91E63] hover:bg-[#C2185B] text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            🔍 Cari
          </button>
        </form>

        {/* Action Items */}
        <div className="flex items-center gap-3">
          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 mr-4">
            <Link
              href="/produk"
              className="text-slate-600 hover:text-[#E91E63] font-bold text-sm transition-colors"
            >
              Katalog
            </Link>
            <Link
              href="/layanan"
              className="text-slate-600 hover:text-[#E91E63] font-bold text-sm transition-colors"
            >
              Layanan
            </Link>
          </nav>

          {/* Cart Icon Button */}
          <Link
            href="/keranjang"
            className={`relative p-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#E91E63] hover:text-[#E91E63] text-slate-600 flex items-center justify-center transition-all ${
              cartAnimate ? "scale-110 border-pink-500 bg-pink-50 text-pink-600" : ""
            }`}
            title="Keranjang Belanja"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#E91E63] text-white font-extrabold text-[10px] rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-md animate-pulse">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Login/Register Button */}
          {mounted && isLoggedIn ? (
            <div className="flex items-center gap-3">
              <span className="hidden md:inline text-xs font-bold text-slate-500">
                Hi, <span className="text-[#E91E63]">{user?.name || "User"}</span>
              </span>
              <button
                onClick={() => {
                  logout();
                  Swal.fire({
                    title: "Keluar Berhasil",
                    text: "Anda telah keluar dari akun Apotek Kurnia.",
                    icon: "success",
                    timer: 1500,
                    showConfirmButton: false
                  });
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4.5 py-2.5 rounded-xl transition-all"
              >
                Keluar
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4.5 py-2.5 rounded-xl transition-all"
            >
              Masuk
            </Link>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl border border-slate-200 md:hidden text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Row (Under header, only on mobile) */}
      <div className="px-4 pb-3 md:hidden">
        <form onSubmit={handleSearch} className="flex bg-slate-50 border border-slate-200 rounded-xl p-1.5">
          <input
            type="text"
            placeholder="Cari obat, vitamin, gejala penyakit..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 bg-transparent px-3 text-xs text-slate-700 placeholder-slate-400 outline-none font-medium"
          />
          <button type="submit" className="bg-[#E91E63] text-white px-3 py-1.5 rounded-lg text-xs font-bold">
            Cari
          </button>
        </form>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 shadow-lg animate-fade-in">
          <Link
            href="/produk"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl hover:bg-pink-50 hover:text-[#E91E63] text-slate-700 font-bold text-sm transition-all"
          >
            📦 Katalog Obat
          </Link>
          <Link
            href="/layanan"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl hover:bg-pink-50 hover:text-[#E91E63] text-slate-700 font-bold text-sm transition-all"
          >
            🩺 Layanan Dokter & Resep
          </Link>
          <Link
            href="/keranjang"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl hover:bg-pink-50 hover:text-[#E91E63] text-slate-700 font-bold text-sm transition-all"
          >
            🛒 Keranjang Belanja ({cartCount})
          </Link>
          <div className="h-px bg-slate-100 my-2"></div>
          <Link
            href="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="block w-full text-center bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-3 rounded-xl shadow-md transition-colors"
          >
            Masuk / Daftar
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
