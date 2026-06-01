"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import Swal from "sweetalert2";

export const CartPage = () => {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();

  const [mounted, setMounted] = useState(false);
  
  // Checkout flow states
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [shippingOption, setShippingOption] = useState<"gosend" | "jne">("gosend");
  const [paymentMethod, setPaymentMethod] = useState<"qris" | "gopay" | "va">("qris");
  
  // Form states
  const [address, setAddress] = useState({
    street: "Jl. Raya Sempur - Plered",
    rtrw: "RT.02/RW.01",
    village: "Sempur",
    district: "Plered",
    city: "Purwakarta",
    province: "Jawa Barat",
    phone: "0821-1568-6365",
    name: "Ahmad Kurnia"
  });

  // Simulated Midtrans modal state
  const [showMidtrans, setShowMidtrans] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "processing" | "completed">("pending");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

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
        confirmButtonColor: "#E91E63",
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
      confirmButtonColor: "#E91E63",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        removeItem(id);
        Swal.fire({
          toast: true,
          position: "bottom-end",
          icon: "success",
          title: `"${name}" berhasil dihapus dari keranjang.`,
          showConfirmButton: false,
          timer: 2000,
        });
      }
    });
  };

  const handleSimulatePayment = () => {
    if (!address.name.trim() || !address.phone.trim() || !address.street.trim()) {
      Swal.fire({
        title: "Form Alamat Belum Lengkap",
        text: "Silakan isi nama penerima, nomor telepon, dan alamat lengkap pengiriman terlebih dahulu.",
        icon: "error",
        confirmButtonText: "Lengkapi Alamat",
        confirmButtonColor: "#E91E63",
      });
      return;
    }

    // Confirm Checkout with SweetAlert2
    Swal.fire({
      title: "Konfirmasi Pesanan",
      text: `Anda akan membayar total ${formatRupiah(grandTotal)} menggunakan Midtrans Sandbox. Lanjutkan?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Bayar Sekarang",
      cancelButtonText: "Periksa Lagi",
      confirmButtonColor: "#E91E63",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        // Generate order ID
        const genId = `APT-KURNIA-${Math.floor(100000 + Math.random() * 900000)}`;
        setOrderId(genId);
        setShowMidtrans(true);
        setPaymentStatus("pending");
        
        // Simulate payment steps
        setTimeout(() => {
          setPaymentStatus("processing");
          setTimeout(() => {
            setPaymentStatus("completed");
          }, 2000);
        }, 1500);
      }
    });
  };

  const handleCompleteOrder = () => {
    setShowMidtrans(false);
    clearCart();
    setStep("success");
    Swal.fire({
      title: "Transaksi Sukses!",
      text: "Terima kasih, pembayaran Anda telah diverifikasi oleh Midtrans Sandbox.",
      icon: "success",
      confirmButtonText: "Lihat Status Pengiriman",
      confirmButtonColor: "#E91E63",
    });
  };

  const handleTrackDelivery = () => {
    Swal.fire({
      title: "Status Pelacakan Pengiriman",
      html: `<div class="text-left space-y-2 text-xs font-semibold">
        <p>🚗 <b>Status:</b> Kurir sedang mengambil obat di Apotek Kurnia Plered.</p>
        <p>⏱️ <b>Estimasi Tiba:</b> ${shippingOption === "gosend" ? "18 Menit" : "1-2 Hari Kerja"}</p>
        <p>👤 <b>Nama Pengantar:</b> GoSend Driver (0812-9988-7766)</p>
      </div>`,
      icon: "info",
      confirmButtonText: "Mengerti",
      confirmButtonColor: "#E91E63",
    });
  };

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* STEP 1: CART LIST VIEW */}
        {step === "cart" && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 tracking-tight">
              Keranjang Belanja 🛒
            </h1>

            {items.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Items List */}
                <div className="lg:col-span-8 space-y-4">
                  {items.map((item) => (
                    <div 
                      key={item.product.id}
                      className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:shadow-md"
                    >
                      {/* Product details */}
                      <div className="flex items-center gap-4">
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl w-20 h-20 flex items-center justify-center text-4xl shadow-inner select-none flex-shrink-0">
                          {item.product.imageUrl}
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{item.product.brand}</span>
                          <h3 className="font-bold text-slate-800 text-sm leading-snug">{item.product.name}</h3>
                          <p className="text-xs font-extrabold text-[#E91E63]">{formatRupiah(item.product.price)}</p>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center gap-4 justify-between w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                        <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
                          <button 
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="px-3 py-2 text-slate-655 font-bold hover:bg-slate-50 text-xs"
                          >
                            -
                          </button>
                          <span className="px-4 text-xs font-bold text-slate-800 min-w-[2rem] text-center select-none">
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="px-3 py-2 text-slate-655 font-bold hover:bg-slate-50 text-xs"
                          >
                            +
                          </button>
                        </div>

                        {/* Delete button */}
                        <button 
                          onClick={() => handleRemoveItem(item.product.id, item.product.name)}
                          className="text-red-500 hover:text-red-650 p-2 hover:bg-red-55 rounded-xl transition-colors font-bold text-xs"
                          title="Hapus barang"
                        >
                          🗑️ Hapus
                        </button>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Sidebar Summary */}
                <div className="lg:col-span-4">
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider border-b border-slate-100 pb-3">Ringkasan Belanja</h3>
                    
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                      <span>Total Barang</span>
                      <span className="text-slate-800 font-bold">{items.reduce((sum, i) => sum + i.quantity, 0)} Pcs</span>
                    </div>

                    <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                      <span>Subtotal Produk</span>
                      <span className="text-slate-800 font-extrabold">{formatRupiah(cartTotal)}</span>
                    </div>

                    <div className="h-px bg-slate-100 my-2"></div>

                    <div className="flex justify-between items-center text-sm font-black text-slate-800">
                      <span>Total Harga</span>
                      <span className="text-[#E91E63] text-lg">{formatRupiah(cartTotal)}</span>
                    </div>

                    <button 
                      onClick={handleStartCheckout}
                      className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow-lg transition-all text-center block"
                    >
                      Lanjut ke Pembayaran 💳
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Empty state */
              <div className="bg-white border border-slate-150 rounded-3xl p-16 text-center max-w-xl mx-auto shadow-sm flex flex-col items-center justify-center space-y-4">
                <span className="text-6xl animate-bounce">🛒</span>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-slate-900 text-lg">Keranjang Belanja Kosong</h3>
                  <p className="text-slate-500 text-xs font-semibold max-w-xs mx-auto leading-relaxed">
                    Keranjang belanja Anda masih kosong. Silakan temukan obat atau vitamin yang Anda butuhkan di katalog kami.
                  </p>
                </div>
                <Link 
                  href="/produk" 
                  className="bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow-md shadow-pink-500/10"
                >
                  Belanja Sekarang
                </Link>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: CHECKOUT VIEW */}
        {step === "checkout" && (
          <div>
            <button 
              onClick={() => setStep("cart")}
              className="mb-6 text-xs font-bold text-[#E91E63] hover:underline flex items-center gap-1.5"
            >
              ← Kembali ke Keranjang
            </button>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 tracking-tight">
              Konfirmasi Pemesanan 📦
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Shipping Address & Selections */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Shipping Address */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 flex justify-between items-center">
                    <span>📍 Alamat Pengiriman</span>
                    <span className="text-[10px] text-slate-450 lowercase">Apotek Kurnia Delivery</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-450 uppercase text-[9px]">Nama Penerima</span>
                      <input 
                        type="text" 
                        value={address.name}
                        onChange={(e) => setAddress({...address, name: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-450 uppercase text-[9px]">Nomor Telepon</span>
                      <input 
                        type="tel" 
                        value={address.phone}
                        onChange={(e) => setAddress({...address, phone: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <span className="font-bold text-slate-455 uppercase text-[9px]">Alamat Jalan</span>
                      <input 
                        type="text" 
                        value={address.street}
                        onChange={(e) => setAddress({...address, street: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-455 uppercase text-[9px]">RT / RW</span>
                      <input 
                        type="text" 
                        value={address.rtrw}
                        onChange={(e) => setAddress({...address, rtrw: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-455 uppercase text-[9px]">Kelurahan</span>
                      <input 
                        type="text" 
                        value={address.village}
                        onChange={(e) => setAddress({...address, village: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-455 uppercase text-[9px]">Kecamatan</span>
                      <input 
                        type="text" 
                        value={address.district}
                        onChange={(e) => setAddress({...address, district: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-slate-455 uppercase text-[9px]">Kota / Kabupaten</span>
                      <input 
                        type="text" 
                        value={address.city}
                        onChange={(e) => setAddress({...address, city: e.target.value})}
                        className="border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#E91E63]"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery Options */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Metode Pengiriman</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs font-bold">
                    
                    {/* Option 1: GoSend */}
                    <div 
                      onClick={() => setShippingOption("gosend")}
                      className={`border p-4 rounded-2xl cursor-pointer transition-all flex flex-col justify-between h-24 ${
                        shippingOption === "gosend"
                          ? "border-[#E91E63] bg-pink-50/20"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-slate-800">🛵 GoSend Kilat (Instant)</span>
                        <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded ${
                          shippingOption === "gosend" ? "bg-pink-100 text-[#E91E63]" : "bg-slate-200"
                        }`}>24 Menit</span>
                      </div>
                      <span className="text-slate-500 font-semibold text-[11px] leading-relaxed">Pengantaran prioritas 24 menit langsung sampai.</span>
                      <span className="text-slate-900 font-extrabold">{formatRupiah(15000)}</span>
                    </div>

                    {/* Option 2: JNE */}
                    <div 
                      onClick={() => setShippingOption("jne")}
                      className={`border p-4 rounded-2xl cursor-pointer transition-all flex flex-col justify-between h-24 ${
                        shippingOption === "jne"
                          ? "border-[#E91E63] bg-pink-50/20"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-slate-800">🚚 JNE / J&T (Reguler)</span>
                        <span className="bg-slate-200 text-slate-650 text-[10px] uppercase font-black px-2 py-0.5 rounded">1-2 Hari</span>
                      </div>
                      <span className="text-slate-500 font-semibold text-[11px] leading-relaxed">Pengiriman kurir paket reguler seluruh Indonesia.</span>
                      <span className="text-slate-900 font-extrabold">{formatRupiah(9000)}</span>
                    </div>

                  </div>
                </div>

                {/* Payment Methods */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Metode Pembayaran (Midtrans Gateway)</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs font-bold">
                    {[
                      { id: "qris", name: "QRIS (GoPay, OVO, DANA)", icon: "📱" },
                      { id: "gopay", name: "GoPay Direct Wallet", icon: "🟢" },
                      { id: "va", name: "Transfer Bank Virtual Account", icon: "🏦" },
                    ].map((method) => (
                      <div 
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`border p-4 rounded-2xl cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                          paymentMethod === method.id
                            ? "border-[#E91E63] bg-pink-50/20"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <span className="text-2xl">{method.icon}</span>
                        <span className="text-slate-800 leading-snug">{method.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Order Summary sidebar */}
              <div className="lg:col-span-4">
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 sticky top-28">
                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider border-b border-slate-100 pb-3">Detail Biaya</h3>

                  <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                    <span>Subtotal Produk</span>
                    <span className="text-slate-800 font-bold">{formatRupiah(cartTotal)}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
                    <span>Biaya Ongkos Kirim</span>
                    <span className="text-slate-800 font-bold">{formatRupiah(shippingFee)}</span>
                  </div>

                  <div className="h-px bg-slate-100 my-2"></div>

                  <div className="flex justify-between items-center text-sm font-black text-slate-800">
                    <span>Total Pembayaran</span>
                    <span className="text-[#E91E63] text-lg">{formatRupiah(grandTotal)}</span>
                  </div>

                  <button 
                    onClick={handleSimulatePayment}
                    className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow-lg transition-all text-center block"
                  >
                    Bayar Sekarang 🚀
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: MOCK ORDER SUCCESS SCREEN */}
        {step === "success" && (
          <div className="max-w-md mx-auto text-center space-y-6 bg-white border border-slate-100 rounded-3xl p-8 sm:p-10 shadow-lg">
            <div className="w-20 h-20 rounded-full bg-pink-50 border border-pink-100 text-[#E91E63] flex items-center justify-center text-4xl mx-auto shadow-inner font-bold">
              ✓
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-900">Pembayaran Berhasil!</h2>
              <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                Terima kasih atas pembelian Anda. Pembayaran telah diverifikasi secara instan melalui Midtrans.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs font-bold text-slate-655 text-left space-y-2.5">
              <div className="flex justify-between border-b border-slate-200/60 pb-2">
                <span>Nomor Order</span>
                <span className="text-slate-900 font-black">{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span>Pengiriman</span>
                <span className="text-slate-900 uppercase">{shippingOption === "gosend" ? "GoSend (24 Menit Sampai)" : "JNE Reguler"}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Bayar</span>
                <span className="text-[#E91E63] font-black">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button 
                onClick={handleTrackDelivery}
                className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs py-3.5 rounded-xl shadow transition-all"
              >
                🚴 Lacak Pengiriman (24 Menit)
              </button>
              <button 
                onClick={() => {
                  setStep("cart");
                  router.push("/produk");
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3.5 rounded-xl transition-all"
              >
                Kembali ke Katalog
              </button>
            </div>
          </div>
        )}

      </div>

      {/* MOCK MIDTRANS SANDBOX PAYMENT WINDOW POPUP */}
      {showMidtrans && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border-4 border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-up">
            {/* Header Midtrans Mock */}
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-pink-400 font-black">💳</span>
                <span className="font-extrabold text-xs tracking-wider uppercase">Midtrans Sandbox Gateway</span>
              </div>
              <span className="bg-[#E91E63] text-white text-[8px] px-2 py-0.5 rounded font-extrabold uppercase">Testing Mode</span>
            </div>

            {/* Content Midtrans Mock */}
            <div className="p-6 space-y-5 text-center">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Transaksi</p>
                <h3 className="text-2xl font-black text-slate-900">{formatRupiah(grandTotal)}</h3>
                <p className="text-[10px] text-slate-500 font-semibold mt-1">ID Transaksi: <b>{orderId}</b></p>
              </div>

              {/* Status Graphic */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col items-center justify-center space-y-3.5">
                {paymentStatus === "pending" && (
                  <>
                    <div className="w-8 h-8 rounded-full border-4 border-slate-350 border-t-pink-600 animate-spin"></div>
                    <span className="font-bold text-xs text-slate-800">Menghubungkan ke Saldo QRIS...</span>
                  </>
                )}
                {paymentStatus === "processing" && (
                  <>
                    <div className="w-8 h-8 rounded-full border-4 border-pink-350 border-t-pink-600 animate-spin"></div>
                    <span className="font-bold text-xs text-slate-800">Memproses Pembayaran Dompet Digital...</span>
                  </>
                )}
                {paymentStatus === "completed" && (
                  <>
                    <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-700 font-black">✓</div>
                    <span className="font-bold text-xs text-pink-850">Pembayaran Berhasil Diterima!</span>
                  </>
                )}
              </div>

              <div className="text-[10px] text-slate-400 font-bold leading-relaxed">
                Ini adalah lingkungan pengujian simulasi sistem pembayaran Midtrans Indonesia. Tidak menggunakan uang riil.
              </div>

              {paymentStatus === "completed" && (
                <button
                  onClick={handleCompleteOrder}
                  className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs py-3.5 rounded-xl shadow-md transition-all"
                >
                  Selesai & Lanjutkan
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CartPage;
