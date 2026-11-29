export interface SkillItem {
  nama: string;
  persen: number;
}

export interface ServiceItem {
  judul: string;
  deskripsi: string;
}

export interface SocialMediaItem {
  keyword: string;
  url: string;
}

export interface SiteConfig {
  namaLengkap: string;
  teksTandaTangan: string;
  daftarProfesi: string[];
  deskripsiSingkat: string;
  alamat: string;
  nomorHpTampil: string;
  linkWhatsApp: string;
  teksTombolUtama: string;
  keahlian: SkillItem[];
  layanan: ServiceItem[];
  sosialMedia: SocialMediaItem[];
  photoUrl?: string;
}

// ============================================================================
// KONFIGURASI UTAMA WEBSITE (SIMPLE EDITING)
// Ubah data di bawah ini untuk memperbarui seluruh konten website secara otomatis.
// ============================================================================
export const SITE_CONFIG: SiteConfig = {
  namaLengkap: "R. DENI RAHMATULLAH",
  teksTandaTangan: "R. Deni.",
  daftarProfesi: ["Web Development", "SEO & Digital Marketing", "UI/UX Design"],
  deskripsiSingkat:
    "Merancang pengalaman digital berkelas tinggi yang memadukan presisi rekayasa web, estetika antarmuka modern, dan strategi pertumbuhan terukur bagi merek maupun bisnis ambisius.",
  alamat: "Garut, Indonesia",
  nomorHpTampil: "+62 812-3456-7890",
  linkWhatsApp:
    "https://wa.me/6281234567890?text=Halo%20saya%20tertarik%20bekerja%20sama",
  teksTombolUtama: "Hubungi via WhatsApp",
  keahlian: [
    { nama: "Web Development", persen: 95 },
    { nama: "SEO & Digital Marketing", persen: 90 },
    { nama: "UI/UX Design", persen: 85 },
  ],
  layanan: [
    {
      judul: "Pembuatan Website",
      deskripsi:
        "Arsitektur web responsif berperforma tinggi dengan animasi sinematik, kode bersih, serta struktur yang siap berskala untuk bisnis modern.",
    },
    {
      judul: "Optimasi SEO",
      deskripsi:
        "Audit teknis menyeluruh, riset kata kunci bernilai tinggi, dan penguatan otoritas organik agar bisnis Anda menempati peringkat teratas mesin pencari.",
    },
    {
      judul: "Branding Digital",
      deskripsi:
        "Perancangan identitas visual, sistem desain konsisten, dan narasi merek yang membangun kepercayaan serta membedakan Anda dari kompetitor.",
    },
  ],
  sosialMedia: [
    {
      keyword: "Facebook",
      url: "https://www.facebook.com/urlnamasayadisini/",
    },
    {
      keyword: "Instagram",
      url: "https://www.instagram.com/urlnamasayadisini/",
    },
    {
      keyword: "TikTok",
      url: "https://www.tiktok.com/@urlnamasayadisini",
    },
  ],
};
