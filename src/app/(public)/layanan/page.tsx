"use client";

import React, { useState } from "react";
import Swal from "sweetalert2";

interface Doctor {
  name: string;
  spec: string;
  exp: string;
  icon: string;
  online: boolean;
}

const doctors: Doctor[] = [
  { name: "dr. Budi Santoso", spec: "Dokter Umum", exp: "8 Tahun Pengalaman", icon: "👨‍⚕️", online: true },
  { name: "dr. Linda Wijaya, Sp.A", spec: "Spesialis Anak (Pediatri)", exp: "12 Tahun Pengalaman", icon: "👩‍⚕️", online: true },
  { name: "dr. Ahmad Hidayat, Sp.PD", spec: "Spesialis Penyakit Dalam", exp: "15 Tahun Pengalaman", icon: "👨‍⚕️", online: false },
  { name: "dr. Siska Amelia, Sp.KK", spec: "Spesialis Kulit & Kelamin", exp: "9 Tahun Pengalaman", icon: "👩‍⚕️", online: true }
];

export const ServicesPage = () => {
  const [activeTab, setActiveTab] = useState<"prescription" | "consult" | "vaccine" | "homecare">("prescription");
  const [phone, setPhone] = useState("");
  const [fileUploaded, setFileUploaded] = useState(false);

  const handlePrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUploaded) {
      Swal.fire({
        title: "Unggahan Resep Kosong",
        text: "Harap pilih foto atau file resep dokter terlebih dahulu sebelum mengirim.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#E91E63",
      });
      return;
    }
    if (!phone.trim()) {
      Swal.fire({
        title: "Nomor WhatsApp Kosong",
        text: "Harap masukkan nomor WhatsApp yang aktif agar apoteker kami dapat menghubungi Anda.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#E91E63",
      });
      return;
    }

    Swal.fire({
      title: "Resep Berhasil Terkirim!",
      text: "Apoteker Apotek Kurnia akan memeriksa resep Anda dan segera menghubungi Anda di WhatsApp dalam 10 menit.",
      icon: "success",
      confirmButtonText: "Selesai",
      confirmButtonColor: "#E91E63",
    });

    setFileUploaded(false);
    setPhone("");
  };

  const handleDoctorClick = (doc: Doctor) => {
    if (doc.online) {
      Swal.fire({
        title: "Membuka Konsultasi",
        text: `Menghubungkan Anda ke chat room dengan ${doc.name} di WhatsApp...`,
        icon: "info",
        timer: 2000,
        showConfirmButton: false,
        didClose: () => {
          window.open(`https://wa.me/6282115686365?text=Halo%20saya%20ingin%20berkonsultasi%20medis%20dengan%20${encodeURIComponent(doc.name)}`, "_blank");
        }
      });
    } else {
      Swal.fire({
        title: "Dokter Tidak Aktif",
        text: `${doc.name} sedang tidak bertugas saat ini. Silakan hubungi dokter lain yang bertanda online.`,
        icon: "error",
        confirmButtonText: "Tutup",
        confirmButtonColor: "#E91E63",
      });
    }
  };

  const handleServiceInquiry = (serviceName: string) => {
    Swal.fire({
      title: `Pesan Layanan ${serviceName}?`,
      text: `Anda akan diarahkan ke WhatsApp Customer Service Apotek Kurnia untuk menjadwalkan dan memproses layanan ${serviceName}.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hubungi Admin",
      cancelButtonText: "Batal",
      confirmButtonColor: "#E91E63",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        window.open(`https://wa.me/6282115686365?text=Halo%20Apotek%20Kurnia,%2520saya%20tertarik%20untuk%20memesan%20layanan%20${encodeURIComponent(serviceName)}`, "_blank");
      }
    });
  };

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-[#E91E63] font-bold text-xs tracking-wider uppercase bg-pink-50 border border-pink-200 px-4 py-1.5 rounded-full inline-block shadow-sm">
            Layanan Kesehatan Digital
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Solusi Medis Apotek Kurnia
          </h1>
          <p className="text-slate-500 font-bold text-sm leading-relaxed">
            Pilih layanan kesehatan digital yang Anda butuhkan di bawah ini untuk memulai.
          </p>
        </div>

        {/* Tabs Bar */}
        <div className="flex flex-wrap justify-center gap-2 mb-10 border-b border-slate-200/80 pb-4 select-none">
          {[
            { id: "prescription", label: "📋 Tebus Resep", icon: "📋" },
            { id: "consult", label: "🩺 Konsultasi Dokter", icon: "🩺" },
            { id: "vaccine", label: "💉 Vaksinasi Ekspres", icon: "💉" },
            { id: "homecare", label: "🏠 Layanan Home Care", icon: "🏠" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-[#E91E63] text-white shadow-md shadow-pink-500/10"
                  : "bg-white text-slate-650 hover:bg-slate-50 border border-slate-200/60 shadow-sm"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="max-w-3xl mx-auto bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
          
          {/* TAB 1: PRESCRIPTION UPLOAD */}
          {activeTab === "prescription" && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">Tebus Resep Dokter Online</h3>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                  Unggah resep resmi dokter Anda di sini. Apoteker kami akan membaca resep, menyiapkan obat asli BPOM, dan memberikan total rincian biaya melalui WhatsApp dalam 10 menit.
                </p>
              </div>

              <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
                {/* Upload Area */}
                <div 
                  onClick={() => setFileUploaded(true)}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                    fileUploaded 
                      ? "border-[#E91E63] bg-pink-50/20" 
                      : "border-slate-300 hover:border-[#E91E63] bg-slate-50"
                  }`}
                >
                  <span className="text-4xl">{fileUploaded ? "✅" : "📷"}</span>
                  <span className="font-bold text-xs text-slate-800">
                    {fileUploaded ? "Resep-Dokter-Terpilih.jpg Terpilih!" : "Klik untuk unggah foto resep dokter Anda"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    Mendukung JPG, PNG, PDF (Maks. 5MB)
                  </span>
                </div>

                {/* WhatsApp Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Nomor HP / WhatsApp Aktif</label>
                  <input
                    type="tel"
                    placeholder="Contoh: 0821-xxxx-xxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-[#E91E63] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow shadow-pink-500/10 transition-all"
                >
                  Kirim Foto Resep Sekarang
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: DOCTOR CONSULTATION */}
          {activeTab === "consult" && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">Konsultasi Dokter Siaga</h3>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                  Pilih dokter umum atau spesialis aktif di bawah ini untuk konsultasi chat, diagnosa awal, dan peresepan obat secara digital.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {doctors.map((doc, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleDoctorClick(doc)}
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
                      {doc.online ? "Mulai Chat" : "Offline"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: EXPRESS VACCINATION */}
          {activeTab === "vaccine" && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">Vaksinasi Ekspres Tanpa Antre</h3>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                  Jadwalkan vaksinasi influenza, hepatitis, meningitis, atau vaksin anak dengan dokter bersertifikasi di outlet Apotek Kurnia terdekat.
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-pink-50 border border-pink-100 rounded-2xl p-4 flex gap-3 text-pink-900">
                  <span className="text-xl">🩺</span>
                  <div className="text-xs font-semibold leading-relaxed">
                    <b>Keuntungan Vaksinasi Apotek Kurnia:</b>
                    <ul className="list-disc pl-4 mt-1 space-y-1 font-medium">
                      <li>Langsung ditangani dokter umum/anak berizin resmi.</li>
                      <li>Vaksin terjamin steril dan disimpan dalam cold chain standar WHO.</li>
                      <li>Free konsultasi pra-vaksinasi & sertifikat vaksinasi digital.</li>
                    </ul>
                  </div>
                </div>

                <div className="border border-slate-200/60 rounded-2xl p-4 space-y-3.5 text-xs font-bold text-slate-650">
                  <p>💊 <b>Pilihan Vaksin Tersedia:</b></p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-semibold">
                    <div className="bg-slate-50 p-3.5 rounded-xl flex justify-between items-center">
                      <span>Vaksin Influenza</span>
                      <span className="text-[#E91E63] font-bold">Rp 249.000</span>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-xl flex justify-between items-center">
                      <span>Vaksin Hepatitis B</span>
                      <span className="text-[#E91E63] font-bold">Rp 180.000</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleServiceInquiry("Vaksinasi & Imunisasi")}
                  className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow transition-all"
                >
                  Hubungi Admin untuk Atur Jadwal
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: HOME CARE */}
          {activeTab === "homecare" && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">Layanan Panggilan Medis ke Rumah</h3>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                  Perawat profesional berizin datang langsung ke rumah Anda untuk perawatan medis, suntik vitamin, ganti balutan luka, hingga pemasangan infus.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-slate-650">
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl space-y-1">
                    <span className="text-xl">🩹</span>
                    <h4 className="font-bold text-slate-800">Perawatan Luka</h4>
                    <p className="text-[11px] text-slate-455 font-medium leading-relaxed">Ganti balutan luka pasca-operasi, luka diabetes, atau luka bakar secara steril.</p>
                  </div>
                  <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl space-y-1">
                    <span className="text-xl">💧</span>
                    <h4 className="font-bold text-slate-800">Infus & Injeksi</h4>
                    <p className="text-[11px] text-slate-455 font-medium leading-relaxed">Pemberian cairan hidrasi, vitamin booster, atau injeksi obat atas resep dokter.</p>
                  </div>
                </div>

                <button
                  onClick={() => handleServiceInquiry("Home Care & Visit")}
                  className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4 rounded-xl shadow transition-all"
                >
                  Hubungi Layanan Panggilan Home Care
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
