import React from "react";
import Link from "next/link";
import { 
  MapPin, 
  PhoneCall, 
  AtSign, 
  Home, 
  Package, 
  Search, 
  ShoppingCart, 
  Pill, 
  Sparkles, 
  Activity, 
  Leaf, 
  ShieldCheck 
} from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-primary-dark text-slate-300 pt-16 pb-8 px-4 sm:px-6 lg:px-8 border-t-4 border-primary">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
        {/* Brand Information Column */}
        <div className="md:col-span-5 flex flex-col space-y-6">
          <div className="flex items-center gap-2.5 select-none">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-primary bg-white shadow-sm">
              <img 
                src="/logo.svg" 
                alt="Apotek Kurnia Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-sans font-black text-xl tracking-tight text-white">
                Apotek<span className="text-accent"> Kurnia</span>
              </span>
              <span className="text-[9px] font-bold text-slate-350 uppercase tracking-widest mt-0.5">
                Ramah, Cepat, Terpercaya
              </span>
            </div>
          </div>
          
          <p className="text-sm text-slate-300 leading-relaxed max-w-sm font-medium">
            Apotek Kurnia adalah apotek online terpercaya di Indonesia dengan layanan kirim kilat 24 menit sampai. Kami menjamin 100% keaslian obat terdaftar BPOM dan Kemenkes RI.
          </p>

          <div className="text-xs space-y-3 border-t border-primary-dark/30 pt-5 text-slate-300 font-medium">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span>
                <b>Alamat:</b> Jl. Raya Sempur - Plered, RT.02/RW.01, Kel. Sempur, Kec. Plered, Kota Purwakarta, Provinsi Jawa Barat
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-accent shrink-0" />
              <span>
                <b>WhatsApp CS:</b> 0821-1568-6365 (Respons Cepat)
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <AtSign className="w-4 h-4 text-accent shrink-0" />
              <span>
                <b>Instagram:</b> @ApotekKurnia.id
              </span>
            </p>
          </div>
        </div>

        {/* Links Navigation Columns */}
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
          {/* Quick Navigation Column */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-bold text-sm text-white tracking-wide uppercase">Navigasi</h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link href="/" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Home className="w-3.5 h-3.5 text-primary-light" />
                  <span>Beranda</span>
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-primary-light" />
                  <span>Katalog Obat</span>
                </Link>
              </li>
              <li>
                <Link href="/cari" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-primary-light" />
                  <span>Cari Produk</span>
                </Link>
              </li>
              <li>
                <Link href="/keranjang" className="hover:text-accent transition-colors flex items-center gap-2">
                  <ShoppingCart className="w-3.5 h-3.5 text-primary-light" />
                  <span>Keranjang Belanja</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories Column */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-bold text-sm text-white tracking-wide uppercase">Kategori Populer</h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link href="/produk?kategori=obat-bebas" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Pill className="w-3.5 h-3.5 text-primary-light" />
                  <span>Obat Bebas</span>
                </Link>
              </li>
              <li>
                <Link href="/produk?kategori=vitamin" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-primary-light" />
                  <span>Vitamin & Suplemen</span>
                </Link>
              </li>
              <li>
                <Link href="/produk?kategori=alat-kesehatan" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-primary-light" />
                  <span>Alat Kesehatan</span>
                </Link>
              </li>
              <li>
                <Link href="/produk?kategori=herbal" className="hover:text-accent transition-colors flex items-center gap-2">
                  <Leaf className="w-3.5 h-3.5 text-primary-light" />
                  <span>Obat Herbal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Help Column */}
          <div className="flex flex-col space-y-4">
            <h4 className="font-bold text-sm text-white tracking-wide uppercase">Bantuan & Info</h4>
            <ul className="space-y-2.5 text-xs text-slate-300 font-medium">
              <li>
                <Link href="/produk" className="hover:text-accent transition-colors">Cara Belanja</Link>
              </li>
              <li>
                <a href="https://wa.me/6282115686365" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">Hubungi Kami</a>
              </li>
              <li>
                <Link href="/produk" className="hover:text-accent transition-colors">Syarat & Ketentuan</Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-accent transition-colors">Kebijakan Privasi</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Trust Marks and Bottom Row */}
      <div className="max-w-7xl mx-auto border-t border-primary-dark/30 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-450 font-bold uppercase tracking-wider">
        <p>© 2026 Apotek Kurnia Indonesia. All Rights Reserved.</p>
        <div className="flex items-center gap-2 text-slate-350">
          <ShieldCheck className="w-4 h-4 text-accent inline" />
          <span>Terdaftar Resmi Kemenkes RI & Diawasi oleh BPOM RI</span>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
