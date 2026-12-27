import type { ReactNode } from "react";

/**
 * Rəfdəki məhsulların yastı (2D) rəsmləri. Hamısı 120x140 sahədədir və
 * aşağı kənara (y=140) söykənir ki, rəfin üstündə dursun.
 */
const drawings: Record<string, ReactNode> = {
  "qara-cay-iriyarpaq": (
    <>
      <path d="M26 44h68v96H26z" fill="#C8412B" />
      <path d="M22 28h76v18H22z" fill="#9E2F1D" />
      <path d="M34 60h52v52H34z" fill="#FFF3DC" />
      <path d="M60 104c-16-8-18-24 0-38 18 14 16 30 0 38Z" fill="#2F7D4F" />
      <path d="M60 72v36" stroke="#FFF3DC" strokeWidth="2.5" />
      <path d="M34 122h52v5H34z" fill="#FFB020" />
    </>
  ),
  "elektrik-caydani-1-7-l": (
    <>
      <path d="M82 56h14a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H88" fill="none" stroke="#33425E" strokeWidth="9" />
      <path d="M32 44h50l10 84H22Z" fill="#D5DEEB" />
      <path d="M33 54 14 48l12 24Z" fill="#B4C1D6" />
      <path d="M66 44h16l10 84H72Z" fill="#B4C1D6" />
      <path d="M34 44a24 12 0 0 1 46 0Z" fill="#33425E" />
      <path d="M52 24h10v10H52z" fill="#33425E" />
      <path d="M18 128h78v12H18z" fill="#33425E" />
      <circle cx="34" cy="134" r="3" fill="#FFB020" />
    </>
  ),
  "kend-sudu-3-2": (
    <>
      <path d="M32 58 44 36h32l12 22v82H32Z" fill="#F7FAFF" />
      <path d="M76 36 88 58v82H74V58Z" fill="#D5DEEB" />
      <path d="M42 24h36v14H42z" fill="#2B7BD6" />
      <path d="M32 92c12-10 20 8 42-2v50H32Z" fill="#2B7BD6" />
      <path d="M74 90c6-3 10-4 14-2v52H74Z" fill="#1E5FAE" />
      <path d="M53 64c7 9 9 12 9 16a9 9 0 0 1-18 0c0-4 2-7 9-16Z" fill="#2B7BD6" />
    </>
  ),
  "simsiz-qulaqliq-seda-pro": (
    <>
      <path d="M22 104V72a38 38 0 0 1 76 0v32" fill="none" stroke="#FFB020" strokeWidth="9" />
      <path d="M28 88h14v46H28a14 14 0 0 1-14-14v-18a14 14 0 0 1 14-14Z" fill="#F7FAFF" />
      <path d="M92 88H78v46h14a14 14 0 0 0 14-14v-18a14 14 0 0 0-14-14Z" fill="#F7FAFF" />
      <path d="M38 88h10v52H38zM72 88h10v52H72z" fill="#8FA3C4" />
    </>
  ),
  "armudu-stekan-desti-6-eded": (
    <>
      <path d="M38 40h44c0 22-12 26-12 42s12 18 12 34a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14c0-16 12-18 12-34S38 62 38 40Z" fill="#DCE9F7" />
      <path d="M41 56h38c-3 12-9 16-9 26s12 18 12 34a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14c0-16 12-18 12-34s-6-14-9-26Z" fill="#B4481C" />
      <path d="M46 112c0-10 9-14 10-26" fill="none" stroke="#E58A4E" strokeWidth="4" strokeLinecap="round" />
      <path d="M12 130h96l-10 10H22Z" fill="#F7FAFF" />
      <path d="M12 130h96l-3 3H15Z" fill="#FFB020" />
    </>
  ),
  "smartfon-nova-x5": (
    <>
      <rect x="32" y="26" width="56" height="114" rx="9" fill="#050E20" />
      <rect x="36" y="31" width="48" height="104" rx="5" fill="#2B7BD6" />
      <path d="M36 98c16-18 30 6 48-16v48a5 5 0 0 1-5 5H41a5 5 0 0 1-5-5Z" fill="#FFB020" />
      <circle cx="68" cy="58" r="9" fill="#FFF3DC" />
      <circle cx="60" cy="36" r="2" fill="#050E20" />
    </>
  ),
  "mekteb-cantasi": (
    <>
      <path d="M46 38V28a14 10 0 0 1 28 0v10" fill="none" stroke="#1B5E3A" strokeWidth="6" />
      <path d="M24 72a36 38 0 0 1 72 0v58a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10Z" fill="#2F8F5B" />
      <path d="M34 92h52v38H34z" fill="#1B5E3A" />
      <path d="M34 92h52v12H34z" fill="#247249" />
      <path d="M56 98h8v14h-8z" fill="#FFB020" />
      <path d="M40 66h40" stroke="#1B5E3A" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  "taxta-kublar-50-eded": (
    <>
      <path d="M14 98h42v42H14z" fill="#E0573C" />
      <path d="M62 98h42v42H62z" fill="#2B7BD6" />
      <path d="M38 54h42v42H38z" fill="#FFB020" />
      <path d="M35 108v22M24 119h22" stroke="#FFF3DC" strokeWidth="6" />
      <circle cx="83" cy="119" r="11" fill="#FFF3DC" />
      <path d="m59 63 11 24H48Z" fill="#FFF3DC" />
      <path d="m40 52 19-24 19 24Z" fill="#2F8F5B" />
    </>
  ),
};

export const shelfSlugs = Object.keys(drawings);

export function ProductDrawing({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden>
      {drawings[slug]}
    </svg>
  );
}
