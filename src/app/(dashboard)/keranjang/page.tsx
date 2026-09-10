"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  MapPin,
  Bike,
  Truck,
  CheckCircle2,
  Package,
  Rocket,
  MessageCircle,
  X,
  ExternalLink,
  PhoneCall,
  UserCheck,
  ShieldCheck,
  Clock,
  Sparkles,
  FileText,
  ChevronRight,
} from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

interface AdminContact {
  id: number;
  label: string;
  name: string;
  role: string;
  phone: string;
  displayPhone: string;
  badge: string;
  badgeColor: string;
  avatarBg: string;
  avatarIcon: string;
  description: string;
}

const ADMIN_LIST: AdminContact[] = [
  {
    id: 1,
    label: "Admin 1",
    name: "Asep — Layanan Cepat & Farmasi",
    role: "Customer Care & Konfirmasi Instan",
    phone: "628978400031",
    displayPhone: "0897-8400-031",
    badge: "Fast Response",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    avatarBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
    avatarIcon: "👨‍💼",
    description: "Melayani konfirmasi pesanan instan, cek stok obat, & penerimaan resep dokter.",
  },
  {
    id: 2,
    label: "Admin 2",
    name: "Kak Budi — Konsultasi & Pemesanan",
    role: "Apoteker Pendamping",
    phone: "6281234567891",
    displayPhone: "0812-3456-7891",
    badge: "Konsultasi Siap",
    badgeColor: "bg-teal-100 text-teal-800 border-teal-200",
    avatarBg: "bg-teal-50 text-teal-600 border-teal-200",
    avatarIcon: "👨‍⚕️",
    description: "Melayani konsultasi aturan minum obat, vitamin harian, & pemesanan jumlah besar.",
  },
  {
    id: 3,
    label: "Admin 3",
    name: "Kak Rina — Pengiriman & Kurir",
    role: "Operasional Kurir Ekspres",
    phone: "6285712345678",
    displayPhone: "0857-1234-5678",
    badge: "Siap Antar 24 Menit",
    badgeColor: "bg-cyan-100 text-cyan-800 border-cyan-200",
    avatarBg: "bg-cyan-50 text-cyan-600 border-cyan-200",
    avatarIcon: "🛵",
    description: "Spesialis pengantaran instan 24 menit & koordinasi armada pengantaran ke rumah.",
  },
];

export const CartPage = () => {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const [mounted, setMounted] = useState(false);
  
  // Checkout flow states
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [shippingOption, setShippingOption] = useState<"gosend" | "jne">("gosend");
  
  // Form states
  const [address, setAddress] = useState({
    street: "Jl. Raya Sempur - Plered",
    rtrw: "RT.02/RW.01",
    village: "Sempur",
    district: "Plered",
    city: "Purwakarta",
    province: "Jawa Barat",
    phone: "0821-1568-6365",
    name: "Ahmad Kurnia",
    notes: "",
  });

  // Admin WhatsApp selection modal state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [selectedAdmin, setSelectedAdmin] = useState<AdminContact | null>(null);
  const [lastWaUrl, setLastWaUrl] = useState("");

  useEffect(() => {
    setMounted(true);
    // Auto-fill user profile if available
    if (user) {
      setAddress((prev) => ({
        ...prev,
        name: user.name || prev.name,
        phone: user.phone || prev.phone,
        street: user.addressStreet || prev.street,
        rtrw: user.addressRtrw || prev.rtrw,
        village: user.addressVillage || prev.village,
        district: user.addressDistrict || prev.district,
        city: user.addressCity || prev.city,
        province: user.addressProvince || prev.province,
      }));
    }
  }, [user]);

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4 mx-auto mb-6"></div>
        <div className="h-64 bg-slate-200 rounded-3xl w-full"></div>
      </div>
    );
  }

  const formatRupiah = (amount: number) => {
    return `Rp ${amount.toLocaleString("id-ID")}`;
  };

  const cartTotal = getTotalPrice();
  const shippingFee = shippingOption === "gosend" ? 15000 : 9000;
  const grandTotal = cartTotal + shippingFee;

  const handleStartCheckout = () => {
    if (items.length === 0) {
      Swal.fire({
        title: "Keranjang Kosong",
        text: "Anda belum menambahkan produk apa pun ke keranjang belanja.",
        icon: "warning",
        confirmButtonText: "Mulai Belanja",
        confirmButtonColor: "#2A8F85",
      }).then(() => {
        router.push("/produk");
      });
      return;
    }
    setStep("checkout");
  };

  const handleRemoveItem = (id: string, name: string) => {
    Swal.fire({
      title: "Hapus Barang?",
      text: `Apakah Anda yakin ingin menghapus "${name}" dari keranjang belanja?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#2A8F85",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        removeItem(id);
        Swal.fire({
          title: "Terhapus",
          text: `"${name}" telah dihapus dari keranjang.`,
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  };

  // Step to open WhatsApp admin selection modal
  const handleOpenPaymentPopup = () => {
    if (!address.name.trim() || !address.phone.trim() || !address.street.trim()) {
      Swal.fire({
        title: "Form Belum Lengkap",
        text: "Silakan isi nama penerima, nomor WhatsApp/telepon, dan alamat pengiriman terlebih dahulu.",
        icon: "warning",
        confirmButtonText: "Lengkapi Data",
        confirmButtonColor: "#2A8F85",
      });
      return;
    }

    // Open Admin Selection Modal
    setShowAdminModal(true);
  };

  // When user selects Admin 1, Admin 2, or Admin 3
  const handleSelectAdmin = async (admin: AdminContact) => {
    setShowAdminModal(false);

    // 1. Generate Order ID
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const genOrderId = `ORD-${dateStr}-${randomCode}`;
    setOrderId(genOrderId);
    setSelectedAdmin(admin);

    // 2. Format detailed message for WhatsApp
    const itemList = items
      .map(
        (item, idx) =>
          `${idx + 1}. *${item.product.name}*\n   • Qty: ${item.quantity}x @ Rp ${item.product.price.toLocaleString("id-ID")}\n   • Subtotal: Rp ${(item.product.price * item.quantity).toLocaleString("id-ID")}`
      )
      .join("\n\n");

    const courierText =
      shippingOption === "gosend"
        ? "GoSend Instan (24 Menit Sampai)"
        : "JNE / J&T Reguler (1-2 Hari)";

    const fullAddress = `${address.street}, ${address.rtrw}, Kel. ${address.village}, Kec. ${address.district}, ${address.city}, ${address.province}`;

    const waMessage = `Halo *Apotek Kurnia* (${admin.name}), saya ingin konfirmasi pesanan obat saya:

📋 *KODE PESANAN:* ${genOrderId}
📅 *WAKTU:* ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })} WIB

👤 *DATA PENERIMA:*
• *Nama Penerima:* ${address.name}
• *No. WhatsApp / HP:* ${address.phone}
• *Alamat Pengiriman:* ${fullAddress}
• *Kurir Pengiriman:* ${courierText}
${address.notes?.trim() ? `• *Catatan Tambahan:* ${address.notes.trim()}\n` : ""}
💊 *DETAIL DAFTAR OBAT:*
${itemList}

💰 *RINCIAN BIAYA:*
• Subtotal Produk: Rp ${cartTotal.toLocaleString("id-ID")}
• Ongkos Kirim: Rp ${shippingFee.toLocaleString("id-ID")}
• *TOTAL PEMBAYARAN:* *Rp ${grandTotal.toLocaleString("id-ID")}*

Mohon dibantu konfirmasi pesanan dan nomor rekening / QRIS untuk pembayarannya. Terima kasih! 🙏`;

    const cleanPhone = admin.phone.replace(/\D/g, "").replace(/^0/, "62");
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(waMessage)}`;
    setLastWaUrl(waUrl);

    // 3. Save order to backend MySQL if user is logged in
    if (token) {
      try {
        const formattedItems = items.map((item) => {
          const numId = parseInt(String(item.product.id).replace(/\D/g, ""), 10) || 1;
          return {
            productId: numId,
            quantity: item.quantity,
            unitPrice: item.product.price,
          };
        });

        await fetch("/api/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: formattedItems,
            shippingMethod: shippingOption === "gosend" ? "GOSEND" : "JNE",
            shippingFee,
            shippingAddress: fullAddress,
            recipientName: address.name,
            recipientPhone: address.phone,
            paymentMethod: "QRIS",
          }),
        });
      } catch (e) {
        console.error("Gagal simpan order ke database:", e);
      }
    }

    // 4. Open WhatsApp directly in new tab/window
    window.open(waUrl, "_blank");

    // 5. Clear cart and show success confirmation step
    clearCart();
    setStep("success");

    Swal.fire({
      title: "Mengarahkan ke WhatsApp!",
      text: `Chat ke ${admin.name} telah dibuka. Seluruh data pemesanan telah otomatis terisi di chat WhatsApp Anda.`,
      icon: "success",
      confirmButtonText: "Lihat Bukti Pemesanan",
      confirmButtonColor: "#2A8F85",
    });
  };

  const handleTrackDelivery = () => {
    Swal.fire({
      title: "Status Pelacakan Pengiriman",
      html: `<div class="text-left space-y-2 text-xs font-semibold">
        <p><b>Status:</b> Pesanan sedang dipersiapkan oleh Apoteker Apotek Kurnia Plered.</p>
        <p><b>Estimasi Waktu:</b> ${shippingOption === "gosend" ? "24 Menit Sampai" : "1-2 Hari Kerja"}</p>
        <p><b>Admin Pendamping:</b> ${selectedAdmin ? selectedAdmin.name : "Admin Apotek Kurnia"}</p>
      </div>`,
      icon: "info",
      confirmButtonText: "Mengerti",
      confirmButtonColor: "#2A8F85",
    });
  };

  return (
    <div className="bg-[#F3FFFD] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* STEP 1: CART LIST VIEW */}
        {step === "cart" && (
          <div>
            <ScrollReveal variant="fade-up" duration={500}>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 tracking-tight flex items-center gap-3">
                Keranjang Belanja <ShoppingCart className="w-7 h-7 text-primary" />
              </h1>
            </ScrollReveal>

            {items.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Items List */}
                <div className="lg:col-span-8 space-y-4">
                  {items.map((item, index) => (
                    <ScrollReveal key={item.product.id} variant="fade-up" delay={index * 60} duration={500}>
                      <div 
                        className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:shadow-md"
                      >
                        {/* Product details */}
                        <div className="flex items-center gap-4">
                          <div className="bg-slate-50 border border-slate-100 rounded-2xl w-20 h-20 overflow-hidden shadow-inner flex-shrink-0 flex items-center justify-center">
                            {item.product.imageUrl && (item.product.imageUrl.startsWith("http") || item.product.imageUrl.startsWith("/")) ? (
                              <img
                                src={item.product.imageUrl}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&auto=format&fit=crop&q=80"
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{item.product.brand}</span>
                            <h3 className="font-bold text-slate-900 text-sm">{item.product.name}</h3>
                            <div className="text-primary font-black text-sm">
                              {formatRupiah(item.product.price)}
                            </div>
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                          <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                            <button 
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100 shadow-xs active:scale-95"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center font-black text-xs text-slate-900">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100 shadow-xs active:scale-95"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button 
                            onClick={() => handleRemoveItem(item.product.id, item.product.name)}
                            className="text-slate-400 hover:text-danger p-2 transition-colors"
                            title="Hapus Barang"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>

                {/* Summary */}
                <div className="lg:col-span-4">
                  <ScrollReveal variant="fade-up" delay={200} duration={500}>
                    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5 sticky top-28">
                      <h2 className="font-black text-slate-900 text-base border-b border-slate-100 pb-3">Ringkasan Belanja</h2>
                      
                      <div className="space-y-3 text-xs font-semibold text-slate-600">
                        <div className="flex justify-between">
                          <span>Total Item</span>
                          <span className="text-slate-900 font-bold">{items.reduce((t, i) => t + i.quantity, 0)} Produk</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="text-slate-900 font-black text-sm">{formatRupiah(cartTotal)}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-4">
                        <button 
                          onClick={handleStartCheckout}
                          className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-sm py-4 rounded-xl shadow-lg transition-all text-center flex items-center justify-center gap-2 active:scale-98"
                        >
                          Lanjut Konfirmasi Pesanan <Rocket className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            ) : (
              <ScrollReveal variant="scale-up" duration={500}>
                <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl p-10 max-w-lg mx-auto shadow-sm space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                    <ShoppingCart className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-black text-slate-800">Keranjang Masih Kosong</h3>
                  <p className="text-xs text-slate-500 font-semibold max-w-xs mx-auto">
                    Temukan aneka obat resep, vitamin, dan alat kesehatan asli berkualitas di katalog kami.
                  </p>
                  <Link 
                    href="/produk" 
                    className="inline-block bg-primary hover:bg-primary-dark text-white font-bold text-xs px-6 py-3.5 rounded-xl shadow transition-all mt-2"
                  >
                    Mulai Belanja Sekarang
                  </Link>
                </div>
              </ScrollReveal>
            )}
          </div>
        )}

        {/* STEP 2: CHECKOUT & KONFIRMASI PEMESANAN */}
        {step === "checkout" && (
          <div>
            <button 
              onClick={() => setStep("cart")}
              className="mb-6 text-xs font-bold text-primary hover:underline flex items-center gap-1.5 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" /> Kembali ke Keranjang
            </button>

            <ScrollReveal variant="fade-up" duration={500}>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 tracking-tight flex items-center gap-3">
                Konfirmasi Pemesanan <Package className="w-7 h-7 text-primary" />
              </h1>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Form Data Diri & Pengiriman */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Form Data Diri */}
                <ScrollReveal variant="fade-up" duration={500}>
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 flex justify-between items-center">
                      <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Data Diri & Alamat Pengiriman</span>
                      <span className="text-[10px] font-bold text-primary bg-primary-light/50 px-2 py-0.5 rounded-full">Wajib Diisi</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">Nama Lengkap Penerima *</span>
                        <input 
                          type="text" 
                          value={address.name}
                          placeholder="Masukkan nama penerima..."
                          onChange={(e) => setAddress({...address, name: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-bold text-slate-800"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">No. WhatsApp / HP *</span>
                        <input 
                          type="tel" 
                          value={address.phone}
                          placeholder="08xxxxxxxxxx"
                          onChange={(e) => setAddress({...address, phone: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-bold text-slate-800"
                        />
                      </div>
                      <div className="sm:col-span-2 flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">Alamat Jalan & Nomor Rumah *</span>
                        <input 
                          type="text" 
                          value={address.street}
                          placeholder="Contoh: Jl. Raya Sempur No. 45..."
                          onChange={(e) => setAddress({...address, street: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-bold text-slate-800"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">RT / RW</span>
                        <input 
                          type="text" 
                          value={address.rtrw}
                          placeholder="Contoh: RT.02/RW.01"
                          onChange={(e) => setAddress({...address, rtrw: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">Desa / Kelurahan</span>
                        <input 
                          type="text" 
                          value={address.village}
                          placeholder="Contoh: Sempur"
                          onChange={(e) => setAddress({...address, village: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">Kecamatan</span>
                        <input 
                          type="text" 
                          value={address.district}
                          placeholder="Contoh: Plered"
                          onChange={(e) => setAddress({...address, district: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">Kota / Kabupaten</span>
                        <input 
                          type="text" 
                          value={address.city}
                          placeholder="Contoh: Purwakarta"
                          onChange={(e) => setAddress({...address, city: e.target.value})}
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                      </div>
                      <div className="sm:col-span-2 flex flex-col gap-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px]">Catatan Tambahan untuk Admin & Kurir (Opsional)</span>
                        <textarea 
                          rows={2}
                          value={address.notes}
                          onChange={(e) => setAddress({...address, notes: e.target.value})}
                          placeholder="Contoh: Titip di pos satpam depan, foto resep dokter akan dikirim melalui chat WhatsApp, patokan rumah cat hijau..."
                          className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-xs resize-none font-medium"
                        />
                      </div>
                    </div>
                  </div>
                </ScrollReveal>

                {/* Pilihan Kurir Pengiriman */}
                <ScrollReveal variant="fade-up" delay={80} duration={500}>
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Metode Pengiriman</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs font-bold">
                      
                      {/* Option 1: GoSend */}
                      <div 
                        onClick={() => setShippingOption("gosend")}
                        className={`border-2 p-4 rounded-2xl cursor-pointer transition-all flex flex-col justify-between h-28 ${
                          shippingOption === "gosend"
                            ? "border-primary bg-primary-light/20 shadow-sm"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-slate-900 flex items-center gap-1.5 font-bold"><Bike className="w-4 h-4 text-primary" /> Kurir Instan (GoSend)</span>
                          <span className="bg-primary text-white text-[9px] uppercase font-black px-2 py-0.5 rounded-full">24 Menit Sampai</span>
                        </div>
                        <span className="text-slate-500 font-semibold text-[11px] leading-relaxed">Prioritas pengantaran obat kilat langsung sampai di rumah.</span>
                        <span className="text-primary font-black text-sm">{formatRupiah(15000)}</span>
                      </div>

                      {/* Option 2: JNE */}
                      <div 
                        onClick={() => setShippingOption("jne")}
                        className={`border-2 p-4 rounded-2xl cursor-pointer transition-all flex flex-col justify-between h-28 ${
                          shippingOption === "jne"
                            ? "border-primary bg-primary-light/20 shadow-sm"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-slate-900 flex items-center gap-1.5 font-bold"><Truck className="w-4 h-4 text-slate-600" /> JNE / J&T (Reguler)</span>
                          <span className="bg-slate-200 text-slate-700 text-[9px] uppercase font-black px-2 py-0.5 rounded-full">1-2 Hari</span>
                        </div>
                        <span className="text-slate-500 font-semibold text-[11px] leading-relaxed">Pengiriman kurir paket reguler untuk seluruh Indonesia.</span>
                        <span className="text-slate-900 font-black text-sm">{formatRupiah(9000)}</span>
                      </div>

                    </div>
                  </div>
                </ScrollReveal>

                {/* Info Alur Pembayaran WhatsApp */}
                <ScrollReveal variant="fade-up" delay={120} duration={500}>
                  <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-[#F3FFFD] border border-emerald-200/80 rounded-3xl p-6 shadow-sm space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-slate-900">Alur Pembayaran Langsung via WhatsApp Admin</h4>
                        <p className="text-xs text-slate-600 font-medium">Data pesanan Anda akan otomatis dirangkum dan diteruskan ke chat admin WhatsApp.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-[11px] font-semibold text-slate-700">
                      <div className="bg-white/80 border border-emerald-100 p-2.5 rounded-xl flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-[10px] flex-shrink-0">1</span>
                        <span>Klik Lakukan Pembayaran</span>
                      </div>
                      <div className="bg-white/80 border border-emerald-100 p-2.5 rounded-xl flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-[10px] flex-shrink-0">2</span>
                        <span>Pilih Admin 1, 2, atau 3</span>
                      </div>
                      <div className="bg-white/80 border border-emerald-100 p-2.5 rounded-xl flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-[10px] flex-shrink-0">3</span>
                        <span>Chat WA otomatis terisi pesan</span>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>

              </div>

              {/* Order Summary sidebar */}
              <div className="lg:col-span-4">
                <ScrollReveal variant="fade-up" delay={200} duration={500}>
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5 sticky top-28">
                    <h3 className="font-black text-slate-900 text-base border-b border-slate-100 pb-3">Ringkasan Biaya</h3>

                    <div className="space-y-3 text-xs font-semibold text-slate-600">
                      <div className="flex justify-between items-center">
                        <span>Subtotal Produk ({items.length} jenis)</span>
                        <span className="text-slate-900 font-bold">{formatRupiah(cartTotal)}</span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span>Biaya Pengiriman ({shippingOption === "gosend" ? "GoSend 24 Menit" : "JNE Reguler"})</span>
                        <span className="text-slate-900 font-bold">{formatRupiah(shippingFee)}</span>
                      </div>
                    </div>

                    <div className="h-px bg-slate-100 my-1"></div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm font-black text-slate-900">Total Tagihan</span>
                      <span className="text-primary text-xl font-black">{formatRupiah(grandTotal)}</span>
                    </div>

                    <button 
                      onClick={handleOpenPaymentPopup}
                      className="w-full bg-primary hover:bg-primary-dark text-white font-extrabold text-sm py-4 rounded-2xl shadow-lg transition-all text-center flex items-center justify-center gap-2 hover:shadow-xl active:scale-98"
                    >
                      <span>Lakukan Pembayaran</span>
                      <Rocket className="w-4 h-4" />
                    </button>

                    <p className="text-[10px] text-center text-slate-450 font-semibold leading-relaxed">
                      Dengan mengklik tombol di atas, Anda akan memilih admin WhatsApp untuk konfirmasi dan panduan transfer/QRIS.
                    </p>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: ORDER SUCCESS SCREEN */}
        {step === "success" && (
          <ScrollReveal variant="scale-up" duration={600}>
            <div className="max-w-lg mx-auto text-center space-y-6 bg-white border border-slate-100 rounded-3xl p-8 sm:p-10 shadow-xl">
              <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
              </div>
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-3 py-1 rounded-full">
                  Pemesanan Diteruskan ke WhatsApp
                </span>
                <h2 className="text-2xl font-black text-slate-900">Konfirmasi Pemesanan Berhasil!</h2>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed max-w-sm mx-auto">
                  Data pesanan Anda telah dirangkum dan diteruskan ke chat WhatsApp <b>{selectedAdmin?.name || "Admin Apotek Kurnia"}</b>.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-xs font-bold text-slate-700 text-left space-y-3">
                <div className="flex justify-between border-b border-slate-200/70 pb-2.5">
                  <span className="text-slate-500 font-semibold">Kode Pesanan</span>
                  <span className="text-slate-900 font-black text-sm tracking-wide">{orderId}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/70 pb-2.5">
                  <span className="text-slate-500 font-semibold">Admin Pendamping</span>
                  <span className="text-emerald-700 font-black">{selectedAdmin?.label} ({selectedAdmin?.name})</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/70 pb-2.5">
                  <span className="text-slate-500 font-semibold">Kurir Pengantaran</span>
                  <span className="text-slate-900 uppercase font-extrabold">{shippingOption === "gosend" ? "GoSend Instan (24 Menit)" : "JNE / J&T Reguler"}</span>
                </div>
                <div className="flex justify-between pt-0.5">
                  <span className="text-slate-500 font-semibold">Total yang Harus Dibayar</span>
                  <span className="text-primary font-black text-base">{formatRupiah(grandTotal)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                {lastWaUrl && (
                  <a 
                    href={lastWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 fill-white text-emerald-600" /> Buka Ulang Chat WhatsApp ({selectedAdmin?.label})
                  </a>
                )}
                <button 
                  onClick={handleTrackDelivery}
                  className="w-full bg-primary-light/40 hover:bg-primary-light/70 text-primary-dark font-bold text-xs py-3.5 rounded-xl border border-primary-mid/40 transition-all flex items-center justify-center gap-2"
                >
                  <Bike className="w-4 h-4" /> Lacak Estimasi Pengiriman
                </button>
                <button 
                  onClick={() => {
                    setStep("cart");
                    router.push("/produk");
                  }}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3.5 rounded-xl transition-all"
                >
                  Kembali ke Katalog Obat
                </button>
              </div>
            </div>
          </ScrollReveal>
        )}

      </div>

      {/* POPUP MODAL: PILIH ADMIN WHATSAPP 1, 2, 3 */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up">
            
            {/* Header Modal */}
            <div className="bg-gradient-to-r from-primary to-primary-dark text-white p-6 relative">
              <button 
                onClick={() => setShowAdminModal(false)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors text-white"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-2xl flex-shrink-0">
                  <MessageCircle className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-accent bg-slate-900/30 px-2.5 py-0.5 rounded-full inline-block mb-1">
                    Layanan Pelanggan Apotek
                  </span>
                  <h3 className="text-xl font-black text-white">Pilih Admin WhatsApp</h3>
                  <p className="text-xs text-white/80 font-medium mt-0.5">
                    Pilih staf admin untuk konfirmasi pemesanan & info rekening pembayaran:
                  </p>
                </div>
              </div>
            </div>

            {/* List of Admins 1, 2, 3 */}
            <div className="p-6 space-y-3.5 max-h-[70vh] overflow-y-auto">
              {ADMIN_LIST.map((admin) => (
                <div
                  key={admin.id}
                  onClick={() => handleSelectAdmin(admin)}
                  className="border-2 border-slate-150 hover:border-primary rounded-2xl p-4 transition-all duration-200 hover:shadow-md hover:bg-primary-light/10 cursor-pointer group flex items-start gap-4 text-left relative"
                >
                  {/* Avatar / Icon */}
                  <div className={`w-12 h-12 rounded-2xl border ${admin.avatarBg} flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-105 transition-transform`}>
                    <span>{admin.avatarIcon}</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-slate-900 text-sm group-hover:text-primary transition-colors">
                        {admin.name}
                      </span>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${admin.badgeColor}`}>
                        {admin.badge}
                      </span>
                    </div>

                    <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                      <PhoneCall className="w-3 h-3 text-emerald-600" /> {admin.displayPhone} • {admin.role}
                    </p>

                    <p className="text-[11px] text-slate-600 font-medium leading-relaxed pt-0.5">
                      {admin.description}
                    </p>
                  </div>

                  {/* Arrow CTA */}
                  <div className="self-center flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-primary group-hover:text-white text-slate-600 flex items-center justify-center transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}

              {/* Total reminder */}
              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-3.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">Total Tagihan Pemesanan:</span>
                <span className="font-black text-primary text-sm">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
              <span className="flex items-center gap-1 text-emerald-700 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Chat WhatsApp langsung terisi data otomatis
              </span>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-xs"
              >
                Batal
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default CartPage;
