import { useState } from "react";
import { Link } from "react-router";
import { ArrowUp } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const LOGO_SRC = "/images/logo-kelas.png";

const PRIMARY_LINKS = [
  { to: "/", label: "Beranda" },
  { to: "/siswa", label: "Direktori Siswa" },
  { to: "/jadwal", label: "Jadwal Kelas" },
  { to: "/kas", label: "Uang Kas" },
  { to: "/momen", label: "Galeri Momen" },
] as const;

const POLICY_LINKS = [
  { to: "/privasi", label: "Kebijakan Privasi" },
  { to: "/syarat", label: "Syarat & Ketentuan" },
  { to: "/konten", label: "Kebijakan Konten & Moderasi" },
  { to: "/cookie", label: "Kebijakan Cookie & Penyimpanan" },
  { to: "/hak-data", label: "Permintaan Hak Data" },
  { to: "/kontak", label: "Kontak & Pelaporan" },
] as const;

const FOOTER_LINK_CLASS = cn(
  buttonVariants({ variant: "link" }),
  "h-auto min-h-11 justify-start rounded-md px-1 py-1.5 text-left text-sm font-medium whitespace-normal text-dark-khaki-800 hover:text-golden-orange-900",
);

export default function Footer() {
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const mainContent = document.getElementById("konten-utama");
    if (mainContent) {
      mainContent.focus({ preventScroll: true });
    }
  };

  return (
    <footer className="border-t border-dark-khaki-200 bg-dark-khaki-100/70 text-dark-khaki-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="md:col-span-2 lg:col-span-5">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-3 rounded-lg pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-golden-orange-800"
            >
              {logoLoadFailed ? (
                <span
                  aria-hidden="true"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-dark-khaki-400 bg-dark-khaki-200 font-display text-lg font-bold text-dark-khaki-950"
                >
                  L
                </span>
              ) : (
                <img
                  src={LOGO_SRC}
                  alt="Logo Kelas LEVANTRA"
                  width={44}
                  height={44}
                  loading="lazy"
                  className="size-11 shrink-0 rounded-xl object-contain"
                  onError={() => setLogoLoadFailed(true)}
                />
              )}
              <span className="flex flex-col leading-tight">
                <span className="font-display text-lg font-bold tracking-wide text-dark-khaki-950">
                  XII.7 - LEVANTRA
                </span>
                <span className="text-xs font-medium text-dark-khaki-800">
                  SMA Negeri 2 Kuta Selatan
                </span>
              </span>
            </Link>

            <p className="mt-3 text-xs font-semibold tracking-widest text-golden-orange-800 uppercase">
              LEARN VISION TRIUMPH
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-dark-khaki-800">
              Ruang informasi Kelas XII.7 - LEVANTRA untuk melihat struktur
              pengurus, direktori siswa, jadwal pelajaran, ringkasan kas, dan
              galeri momen bersama.
            </p>
          </div>

          <nav aria-label="Navigasi footer" className="lg:col-span-3">
            <h2 className="font-sans text-sm font-bold tracking-wide text-dark-khaki-950 uppercase">
              Jelajahi
            </h2>
            <ul className="mt-3 space-y-0.5">
              {PRIMARY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={FOOTER_LINK_CLASS}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Kebijakan dan tata kelola" className="lg:col-span-4">
            <h2 className="font-sans text-sm font-bold tracking-wide text-dark-khaki-950 uppercase">
              Kebijakan &amp; Tata Kelola
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-1">
              {POLICY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={FOOTER_LINK_CLASS}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Separator className="mt-10 bg-dark-khaki-200" />

        <div className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs leading-relaxed text-dark-khaki-800">
              &copy; {currentYear} Portal Kelas LEVANTRA
            </p>
            <p className="text-xs leading-relaxed text-dark-khaki-800">
              Dokumen kebijakan saat ini masih berstatus draf dan menunggu
              peninjauan pihak sekolah sebelum publikasi final.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleBackToTop}
            className="min-h-11 shrink-0 cursor-pointer gap-2 self-start border-dark-khaki-300 bg-white px-4 py-2 text-xs font-semibold text-dark-khaki-950 hover:bg-dark-khaki-100 hover:text-dark-khaki-950 sm:self-auto"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            Ke atas
          </Button>
        </div>
      </div>
    </footer>
  );
}
