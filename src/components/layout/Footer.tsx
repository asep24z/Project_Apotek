import React from "react";
import Link from "next/link";

export const Footer = () => {
  return (
    <footer className="bg-[#1E000A] text-[#FCE4EC] pt-16 pb-8 px-4 sm:px-6 lg:px-8 border-t-4 border-[#E91E63]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
        {/* Brand Information Column */}
        <div className="md:col-span-5 flex flex-col space-y-6">
          <div className="flex items-center gap-2.5 select-none">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#E91E63] bg-white">
              <img 
                src="/logo.svg" 
                alt="Apotek Kurnia Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-sans font-black text-xl tracking-tight text-white">
                Apotek<span className="text-[#FFE000]"> Kurnia</span>
              </span>
              <span className="text-[9px] font-bold text-slate-350 uppercase tracking-widest mt-0.5">
                Ramah, Cepat, Terpercaya
              </span>
            </div>
          </div>
          
          <p className="text-sm text-slate-300 leading-relaxed max-w-sm font-medium">
            Apotek Kurnia adalah apotek online terpercaya di Indonesia dengan layanan kirim kilat 24 menit sampai. Kami menjamin 100% keaslian obat terdaftar BPOM dan Kemenkes RI.
          </p>

          <div className="text-xs space-y-2 border-t border-pink-900/40 pt-5 text-slate-300 font-medium">
            <p className="flex items-start gap-2">
              <span className="text-base">📍</span>
              <span>
                <b>Alamat:</b> Jl. Raya Sempur - Plered, RT.02/RW.01, Kel. Sempur, Kec. Plered, Kota Purwakarta, Provinsi Jawa Barat
              </span>
            </p>
            <p className="flex items-center gap-2">
              <span className="text-base">🟢</span>
              <span>
                <b>WhatsApp CS:</b> 0821-1568-6365 (Respons Cepat)
              </span>
            </p>
            <p className="flex items-center gap-2">
              <span className="text-base">📷</span>
              <span>
                <b>Instagram:</b> @ApotekKurnia.id
              </span>
            </p>
          </div>
        </div>

        {/* Links Navigation Columns */}
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
          {/* Services Column */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-bold text-sm text-white tracking-wide uppercase">Layanan Kami</h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link href="/layanan" className="hover:text-[#FFE000] transition-colors">🩺 Konsultasi Medis Online</Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-[#FFE000] transition-colors">📋 Tebus Resep Dokter</Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-[#FFE000] transition-colors">💉 Layanan Vaksinasi</Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-[#FFE000] transition-colors">🏠 Home Care & Perawat</Link>
              </li>
            </ul>
          </div>

          {/* Categories Column */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-bold text-sm text-white tracking-wide uppercase">Kategori Populer</h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link href="/produk" className="hover:text-[#FFE000] transition-colors">💊 Obat Bebas</Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-[#FFE000] transition-colors">🧴 Vitamin & Suplemen</Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-[#FFE000] transition-colors">🩺 Alat Kesehatan</Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-[#FFE000] transition-colors">🌿 Obat Herbal</Link>
              </li>
            </ul>
          </div>

          {/* Help Column */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-bold text-sm text-white tracking-wide uppercase">Bantuan & Info</h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link href="/bantuan" className="hover:text-[#FFE000] transition-colors">Cara Belanja</Link>
              </li>
              <li>
                <Link href="/bantuan" className="hover:text-[#FFE000] transition-colors">Hubungi Kami</Link>
              </li>
              <li>
                <Link href="/bantuan" className="hover:text-[#FFE000] transition-colors">Syarat & Ketentuan</Link>
              </li>
              <li>
                <Link href="/bantuan" className="hover:text-[#FFE000] transition-colors">Kebijakan Privasi</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Trust Marks and Bottom Row */}
      <div className="max-w-7xl mx-auto border-t border-pink-900/40 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-450 font-bold uppercase tracking-wider">
        <p>© 2026 Apotek Kurnia Indonesia. All Rights Reserved.</p>
        <div className="flex items-center gap-2 text-slate-350">
          🛡️ Terdaftar Resmi Kemenkes RI & Diawasi oleh BPOM RI
        </div>
      </div>
    </footer>
  );
};
export default Footer;
