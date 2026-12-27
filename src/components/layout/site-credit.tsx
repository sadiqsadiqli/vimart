import { site } from "@/config/site";

/** Müəllif qeydi: saytın ən aşağı sağ küncündə qalmalıdır, silinməməlidir. */
export function SiteCredit() {
  return (
    <div className="on-dark border-t border-white/15 bg-primary-deep">
      <p className="container-page py-4 text-right text-sm text-[#d3def0]">
        <a href={site.author.url} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-4">
          {site.author.name}
        </a>{" "}
        tərəfindən hazırlanıb
      </p>
    </div>
  );
}
