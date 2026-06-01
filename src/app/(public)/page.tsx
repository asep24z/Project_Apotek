"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Product } from "@/types";
import Swal from "sweetalert2";

interface Category {
  icon: string;
  label: string;
  colorClass: string;
  textClass: string;
  slug: string;
}

interface Service {
  icon: string;
  title: string;
  desc: string;
  actionId: string;
}

interface WhyUs {
  icon: string;
  title: string;
  desc: string;
}

const categories: Category[] = [
  { icon: "💊", label: "Obat Bebas", colorClass: "bg-pink-50 border-pink-100", textClass: "text-[#E91E63]", slug: "obat-bebas" },
  { icon: "🧴", label: "Vitamin & Suplemen", colorClass: "bg-amber-50 border-amber-100", textClass: "text-amber-700", slug: "vitamin-suplemen" },
  { icon: "🩺", label: "Alat Kesehatan", colorClass: "bg-rose-50 border-rose-100", textClass: "text-rose-700", slug: "alat-kesehatan" },
  { icon: "🍼", label: "Susu & Nutrisi", colorClass: "bg-orange-50 border-orange-100", textClass: "text-orange-700", slug: "susu-nutrisi" },
  { icon: "🌿", label: "Herbal & Jamu", colorClass: "bg-yellow-50 border-yellow-100", textClass: "text-yellow-800", slug: "herbal" },
  { icon: "💉", label: "Vaksinasi", colorClass: "bg-red-50 border-red-100", textClass: "text-red-700", slug: "vaksinasi" },
  { icon: "🤰", label: "Ibu & Anak", colorClass: "bg-pink-50 border-pink-100", textClass: "text-pink-700", slug: "ibu-anak" },
  { icon: "🛡️", label: "Kontrasepsi", colorClass: "bg-slate-50 border-slate-100", textClass: "text-slate-700", slug: "kontrasepsi" },
];

const featuredProducts: Product[] = [
  { id: "p1", name: "Paracetamol 500mg", slug: "paracetamol-500mg", brand: "Sanbe", category: "obat-bebas", price: 12000, originalPrice: 15000, stock: 99, description: "Obat penurun demam dan pereda nyeri.", imageUrl: "💊", requiresPrescription: false, badge: "Promo", deliveryOptions: ["24 Menit", "Reguler"] },
  { id: "p2", name: "Vitamin C 1000mg", slug: "vitamin-c-1000mg", brand: "Redoxon", category: "vitamin-suplemen", price: 45000, originalPrice: null, stock: 50, description: "Suplemen menjaga daya tahan tubuh.", imageUrl: "🍋", requiresPrescription: false, badge: "Terlaris", deliveryOptions: ["24 Menit", "1 Jam", "Reguler"] },
  { id: "p3", name: "Amoxicillin 500mg Antibiotik", slug: "amoxicillin-500mg", brand: "Indofarma", category: "obat-bebas", price: 18000, originalPrice: null, stock: 20, description: "Antibiotik spektrum luas (butuh resep).", imageUrl: "💊", requiresPrescription: true, badge: "Butuh Resep", deliveryOptions: ["1 Jam", "Reguler"] },
  { id: "p4", name: "Thermometer Digital Flex", slug: "thermometer-digital", brand: "Omron", category: "alat-kesehatan", price: 89000, originalPrice: 110000, stock: 15, description: "Pengukur suhu badan cepat dan akurat.", imageUrl: "🌡️", requiresPrescription: false, badge: "Diskon", deliveryOptions: ["24 Menit", "Reguler"] },
  { id: "p5", name: "Minyak Kayu Putih 120ml", slug: "minyak-kayu-putih-120ml", brand: "Cap Lang", category: "herbal", price: 42000, originalPrice: null, stock: 35, description: "Membantu meredakan perut kembung dan masuk angin.", imageUrl: "🌿", requiresPrescription: false, badge: "Terlaris", deliveryOptions: ["24 Menit", "Reguler"] },
  { id: "p6", name: "Antangin JRG Herbal Cair", slug: "antangin-jrg-herbal", brand: "Deltomed", category: "herbal", price: 21000, originalPrice: 24000, stock: 80, description: "Meredakan masuk angin, meriang, dan lelah.", imageUrl: "🍃", requiresPrescription: false, badge: "Diskon", deliveryOptions: ["24 Menit", "Reguler"] },
];

const services: Service[] = [
  { icon: "🩺", title: "Konsultasi Dokter", desc: "Konsultasi live chat/video dengan dokter umum & spesialis aktif secara online dan respons cepat", actionId: "consult" },
  { icon: "📋", title: "Tebus Resep Dokter", desc: "Unggah foto resep dokter Anda, apoteker kami langsung siapkan obatnya dalam 10 menit", actionId: "prescription" },
  { icon: "💉", title: "Vaksinasi & Imunisasi", desc: "Jadwalkan vaksin influenza, hepatitis, atau anak dengan praktis tanpa antre", actionId: "vaccine" },
  { icon: "🏠", title: "Home Care & Visit", desc: "Layanan perawat medis profesional ke rumah untuk perawatan luka atau infus", actionId: "homecare" },
];

const whyUs: WhyUs[] = [
  { icon: "⚡", title: "24 Menit Sampai", desc: "Layanan kirim kurir instan prioritas, pesanan langsung diantar ke rumah kurang dari 24 menit" },
  { icon: "✅", title: "100% Produk Asli", desc: "Seluruh persediaan obat terjamin aman, tersegel rapat, dan bersertifikasi resmi BPOM & Kemenkes" },
  { icon: "❤️", title: "Layanan Peduli & Ramah", desc: "Apotek Kurnia melayani Anda dengan sepenuh hati setiap hari untuk menjaga kesehatan Anda" },
  { icon: "💳", title: "Metode Bayar Lengkap", desc: "Mendukung QRIS, GoPay, OVO, ShopeePay, DANA, Transfer Bank, hingga Kartu Kredit" },
];

export default function LandingPage() {
  const addItem = useCartStore((state) => state.addItem);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const [searchVal, setSearchVal] = useState("");
  const [prescriptionModal, setPrescriptionModal] = useState(false);
  const [consultationModal, setConsultationModal] = useState(false);

  // SweetAlert2 Toast helper
  const triggerToast = (message: string) => {
    Swal.fire({
      toast: true,
      position: "bottom-end",
      icon: "success",
      title: message,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  };

  const handleAddToCart = (product: Product) => {
    if (!isLoggedIn) {
      Swal.fire({
        title: "Belum Masuk Akun",
        text: "Silakan masuk (login) terlebih dahulu untuk mulai berbelanja di Apotek Kurnia.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Masuk Sekarang",
        cancelButtonText: "Batal",
        confirmButtonColor: "#E91E63",
        cancelButtonColor: "#6B7280",
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = "/login";
        }
      });
      return;
    }
    addItem(product, 1);
    triggerToast(`"${product.name}" masuk keranjang belanja!`);
  };

  const handleSearchClick = (e: React.MouseEvent) => {
    if (!searchVal.trim()) {
      e.preventDefault();
      Swal.fire({
        title: "Pencarian Kosong",
        text: "Silakan masukkan nama obat atau gejala terlebih dahulu untuk melakukan pencarian.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#E91E63",
      });
    }
  };

  const handleServiceClick = (actionId: string) => {
    if (actionId === "prescription") {
      setPrescriptionModal(true);
    } else if (actionId === "consult") {
      setConsultationModal(true);
    } else {
      Swal.fire({
        title: "Layanan Segera Hadir",
        text: `Fitur ${actionId === "vaccine" ? "Pendaftaran Vaksinasi" : "Home Care & Visit"} sedang dalam pengembangan.`,
        icon: "info",
        confirmButtonText: "Baiklah",
        confirmButtonColor: "#E91E63",
      });
    }
  };

  const handlePrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPrescriptionModal(false);
    Swal.fire({
      title: "Resep Berhasil Diunggah!",
      text: "Apoteker Apotek Kurnia sedang meninjau resep Anda. Kami akan menghubungi Anda di WhatsApp dalam waktu maksimal 10 menit.",
      icon: "success",
      confirmButtonText: "Selesai",
      confirmButtonColor: "#E91E63",
    });
  };

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen selection:bg-pink-100 selection:text-pink-850">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFFBE5] via-white to-white py-16 lg:py-24 px-6 border-b border-pink-50">
        {/* Background shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#FFE000]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#E91E63]/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Hero Content */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            <div className="inline-flex items-center gap-2 bg-pink-50 border border-pink-200 text-[#E91E63] text-xs font-bold px-4 py-2 rounded-full shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#E91E63] inline-block animate-ping"></span>
              🏪 Apotek Online Cepat & Lengkap
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-tight tracking-tight">
              Apotek Online Cepat,<br />
              <span className="text-[#E91E63] relative">
                Antar 24 Menit
                <span className="absolute bottom-1.5 left-0 w-full h-3 bg-pink-100/70 -z-10 rounded-full"></span>
              </span> Sampai Rumah
            </h1>
            
            <p className="text-slate-650 text-base sm:text-lg leading-relaxed max-w-xl font-medium">
              Apotek Kurnia menyediakan obat 100% asli, tebus resep dokter kilat, dan layanan konsultasi gratis. Kami menjamin pesanan Anda sampai dalam 24 menit higienis dan tersegel.
            </p>

            {/* Search Bar */}
            <div className="w-full max-w-xl bg-white border-2 border-slate-200 rounded-2xl p-2 flex items-center gap-3 shadow-lg shadow-pink-900/5 focus-within:border-[#E91E63] focus-within:ring-2 focus-within:ring-pink-100 transition-all duration-300">
              <span className="text-xl pl-2 text-slate-400">🔍</span>
              <input 
                type="text" 
                className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 font-bold text-sm outline-none"
                placeholder="Ketik gejala penyakit atau nama obat..."
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
              />
              <Link
                href={searchVal ? `/cari?q=${encodeURIComponent(searchVal)}` : "#"}
                onClick={handleSearchClick}
                className="bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-all duration-300 shadow-md shadow-pink-500/20 hover:shadow-lg"
              >
                Cari Obat
              </Link>
            </div>

            <div className="flex flex-wrap gap-2 items-center text-xs font-bold text-slate-500">
              <span>Pencarian populer:</span>
              {["Paracetamol", "Vitamin C", "Amoxicillin"].map(item => (
                <button 
                  key={item} 
                  onClick={() => setSearchVal(item)}
                  className="bg-white hover:bg-pink-50 hover:text-[#E91E63] hover:border-pink-250 px-3.5 py-2 rounded-lg transition-colors border border-slate-200 shadow-sm"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Hero Logo Circular Box */}
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative w-80 h-80 rounded-full bg-[#FFE000] border-8 border-[#E91E63] flex flex-col items-center justify-center shadow-2xl transition-transform duration-500 hover:rotate-2 overflow-hidden bg-white p-2">
              <img 
                src="/logo.svg" 
                alt="Apotek Kurnia" 
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHY US STRIP */}
      <section className="bg-slate-900 text-white shadow-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-800">
          {whyUs.map((item, idx) => (
            <div key={idx} className="p-6 text-center lg:text-left flex flex-col items-center lg:items-start gap-2 group hover:bg-slate-850 transition-colors duration-300">
              <span className="text-3xl mb-1 group-hover:scale-110 transition-transform duration-300">{item.icon}</span>
              <h3 className="font-bold text-sm text-[#FFE000] tracking-wide uppercase">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-semibold">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="py-16 lg:py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[#E91E63] font-bold text-xs tracking-wider uppercase bg-pink-50 border border-pink-200 px-4 py-1.5 rounded-full inline-block mb-3 shadow-sm">
            Layanan Utama
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
            Solusi Kesehatan Digital Lengkap
          </h2>
          <p className="text-slate-500 font-bold text-sm leading-relaxed">
            Nikmati kemudahan tebus resep online, chat dengan dokter siaga, hingga panggilan medis terpercaya ke rumah Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((item, idx) => (
            <div 
              key={idx} 
              onClick={() => handleServiceClick(item.actionId)}
              className="bg-white border border-slate-100 rounded-3xl p-6 cursor-pointer shadow-sm hover:shadow-xl hover:border-pink-200 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full group"
            >
              <div className="w-14 h-14 rounded-2xl bg-pink-50 border border-pink-100 text-[#E91E63] flex items-center justify-center text-3xl mb-6 group-hover:bg-[#E91E63] group-hover:text-white transition-all duration-350 shadow-inner">
                {item.icon}
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-[#E91E63] transition-colors">{item.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed flex-1 font-semibold">{item.desc}</p>
              <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#E91E63] group-hover:underline">
                Mulai Layanan <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="py-16 bg-gradient-to-br from-white to-[#FFFBE5]/40 border-y border-pink-50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end mb-10 gap-4">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-800">Kategori Obat Populer</h2>
              <p className="text-slate-500 font-bold text-xs mt-1">Pencarian obat berdasarkan klasifikasi medis lengkap</p>
            </div>
            <Link href="/produk" className="text-sm font-bold text-[#E91E63] hover:text-[#C2185B] transition-colors flex items-center gap-1">
              Lihat Semua Kategori <span className="text-base">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {categories.map((cat, idx) => (
              <Link 
                href={`/produk?kategori=${cat.slug}`}
                key={idx} 
                className={`border rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-3 cursor-pointer shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 bg-white ${cat.colorClass}`}
              >
                <span className="text-4xl filter drop-shadow-sm">{cat.icon}</span>
                <span className={`font-bold text-xs leading-tight ${cat.textClass}`}>{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-16 lg:py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end mb-12 gap-4">
          <div className="text-center sm:text-left">
            <span className="text-[#E91E63] font-bold text-xs tracking-wider uppercase bg-pink-50 border border-pink-200 px-4 py-1.5 rounded-full inline-block mb-3 shadow-sm">
              Rekomendasi Terbaik
            </span>
            <h2 className="text-3xl font-black text-slate-800">Produk Obat Terlaris Minggu Ini 🔥</h2>
          </div>
          <Link href="/produk" className="text-sm font-bold text-[#E91E63] hover:text-[#C2185B] transition-colors flex items-center gap-1">
            Lihat Semua Produk <span className="text-base">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((p, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:border-pink-100 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl h-44 flex items-center justify-center text-7xl mb-5 relative overflow-hidden group-hover:scale-98 transition-transform">
                  <span className="filter drop-shadow-md">{p.imageUrl}</span>
                  {p.requiresPrescription && (
                    <span className="absolute top-4 left-4 font-bold text-[9px] tracking-wider uppercase px-2.5 py-1 rounded-full shadow bg-red-600 text-white border border-red-500">
                      Butuh Resep
                    </span>
                  )}
                  {p.badge && !p.requiresPrescription && (
                    <span className="absolute top-4 left-4 font-bold text-[9px] tracking-wider uppercase px-2.5 py-1 rounded-full shadow bg-amber-500 text-white">
                      {p.badge}
                    </span>
                  )}
                  
                  {/* Quick Delivery Tag */}
                  {p.deliveryOptions?.includes("24 Menit") && (
                    <span className="absolute bottom-3 right-3 bg-pink-50 text-pink-700 font-extrabold text-[8px] px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm border border-pink-200">
                      ⚡ 24 Menit
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{p.brand}</span>
                <h3 className="font-bold text-slate-800 text-base mt-0.5 mb-4 group-hover:text-[#E91E63] transition-colors">{p.name}</h3>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex flex-col">
                  <span className="font-black text-lg text-slate-850">Rp {p.price.toLocaleString("id-ID")}</span>
                  {p.originalPrice && (
                    <span className="text-xs text-slate-400 line-through font-bold">
                      Rp {p.originalPrice.toLocaleString("id-ID")}
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => handleAddToCart(p)}
                  className="bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs px-4.5 py-3 rounded-xl transition-all duration-200 hover:shadow-md shadow-sm"
                >
                  + Keranjang
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-[#E91E63] to-[#C2185B] rounded-3xl p-8 sm:p-12 lg:p-16 text-white flex flex-col lg:flex-row justify-between items-center gap-12 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4">
            <h2 className="text-3xl sm:text-4xl font-black leading-tight max-w-md tracking-tight">
              Punya Resep Dokter yang Ingin Ditebus?
            </h2>
            <p className="text-pink-50 font-bold text-sm max-w-md leading-relaxed">
              Unggah foto resep Anda sekarang. Apoteker kami akan segera memproses, menghitung biaya, dan mengirimkan obat ke rumah Anda dalam 24 menit.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap gap-4 justify-center flex-shrink-0">
            <button 
              onClick={() => handleServiceClick("prescription")}
              className="bg-[#FFE000] text-slate-900 font-bold text-sm px-8 py-4 rounded-2xl hover:bg-yellow-400 hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              📋 Unggah Resep Dokter
            </button>
            <button 
              onClick={() => handleServiceClick("consult")}
              className="bg-[#1E000A] text-white font-bold text-sm px-8 py-4 rounded-2xl hover:bg-black hover:scale-105 active:scale-95 transition-all shadow-xl border border-pink-900"
            >
              💬 Konsultasi Dokter WhatsApp
            </button>
          </div>
        </div>
      </section>

      {/* TEBUS RESEP MODAL */}
      {prescriptionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-6 relative shadow-2xl animate-scale-up">
            <button 
              onClick={() => setPrescriptionModal(false)}
              className="absolute top-4 right-4 w-9 h-9 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full flex items-center justify-center font-bold transition-colors"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">📋</span>
              <div className="flex flex-col">
                <h3 className="font-black text-lg text-slate-900">Tebus Resep Dokter</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Verifikasi resep kilat 10 menit</span>
              </div>
            </div>

            <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
              <p className="text-slate-600 text-xs leading-relaxed font-semibold">
                Silakan upload foto resep dokter Anda. Tim Apoteker Apotek Kurnia akan segera memeriksa resep, menyiapkan obat, dan menghubungi Anda via WhatsApp.
              </p>
              
              <div 
                onClick={() => {
                  setPrescriptionModal(false);
                  Swal.fire({
                    title: "Resep Berhasil Diunggah!",
                    text: "Resep Anda sukses diunggah ke server Apotek Kurnia. Apoteker kami akan segera menghubungi Anda di WhatsApp.",
                    icon: "success",
                    confirmButtonColor: "#E91E63"
                  });
                }}
                className="border-2 border-dashed border-slate-300 hover:border-[#E91E63] rounded-2xl p-8 text-center cursor-pointer transition-colors bg-slate-50 flex flex-col items-center justify-center gap-2 group"
              >
                <span className="text-4xl group-hover:scale-110 transition-transform">📷</span>
                <span className="font-bold text-xs text-slate-800">Klik untuk memilih atau seret foto resep</span>
                <span className="text-[10px] text-slate-400 font-bold">Mendukung JPG, PNG, PDF (Maks. 5MB)</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nomor HP / WhatsApp Aktif</label>
                <input 
                  type="tel" 
                  required
                  placeholder="Contoh: 0821-xxxx-xxxx" 
                  className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-[#E91E63] transition-colors"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow-lg shadow-pink-500/20 transition-all"
              >
                Kirim Foto Resep
              </button>
            </form>
          </div>
        </div>
      )}

      {/* KONSULTASI DOKTER MODAL */}
      {consultationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-6 relative shadow-2xl animate-scale-up">
            <button 
              onClick={() => setConsultationModal(false)}
              className="absolute top-4 right-4 w-9 h-9 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full flex items-center justify-center font-bold transition-colors"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🩺</span>
              <div className="flex flex-col">
                <h3 className="font-black text-lg text-slate-900">Konsultasi Medis Online</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tanya Dokter Siaga</span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-slate-655 text-xs leading-relaxed font-semibold">
                Hubungi dokter umum atau spesialis berpengalaman secara online. Silakan pilih dokter aktif di bawah ini:
              </p>

              <div className="space-y-2.5">
                {[
                  { name: "dr. Budi Santoso", spec: "Dokter Umum", exp: "8 Tahun Pengalaman", icon: "👨‍⚕️", online: true },
                  { name: "dr. Linda Wijaya, Sp.A", spec: "Spesialis Anak (Pediatri)", exp: "12 Tahun Pengalaman", icon: "👩‍⚕️", online: true },
                  { name: "dr. Ahmad Hidayat, Sp.PD", spec: "Spesialis Penyakit Dalam", exp: "15 Tahun Pengalaman", icon: "👨‍⚕️", online: false },
                ].map((doc, i) => (
                  <div 
                    key={i} 
                    onClick={() => {
                      if (doc.online) {
                        setConsultationModal(false);
                        Swal.fire({
                          title: "Membuka Chat Room",
                          text: `Menghubungkan Anda ke chat room dengan ${doc.name}... Mohon tunggu sebentar.`,
                          icon: "info",
                          timer: 2000,
                          showConfirmButton: false,
                          didClose: () => {
                            window.open("https://wa.me/6282115686365?text=Halo%20saya%20ingin%20berkonsultasi%20medis", "_blank");
                          }
                        });
                      } else {
                        Swal.fire({
                          title: "Dokter Sedang Offline",
                          text: `${doc.name} sedang tidak bertugas. Silakan pilih dokter lain yang sedang aktif.`,
                          icon: "warning",
                          confirmButtonColor: "#E91E63",
                        });
                      }
                    }}
                    className={`border border-slate-100 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all duration-200 hover:shadow-md ${
                      doc.online ? "hover:border-pink-250 bg-slate-50/50" : "opacity-55 bg-slate-100/50 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{doc.icon}</span>
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-sm text-slate-900">{doc.name}</span>
                        <span className="text-[11px] font-bold text-[#E91E63]">{doc.spec}</span>
                        <span className="text-[10px] font-semibold text-slate-400">{doc.exp}</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-bold uppercase px-2.5 py-1 rounded-full ${
                      doc.online ? "bg-pink-100 text-[#E91E63]" : "bg-slate-200 text-slate-600"
                    }`}>
                      {doc.online ? "Online" : "Offline"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
