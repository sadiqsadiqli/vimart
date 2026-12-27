/**
 * Demo məhsullarının yastı (2D) rəsmləri. `npm run images` bunlardan
 * public/products/*.svg fayllarını yaradır. Sahə 120x140-dır, məhsul aşağı
 * kənara (y=140) söykənir. Real layihədə yerini fotolar tutur.
 */
type Shade = { base: string; dark: string; light: string };

export const shades: Record<string, Shade> = {
  "Qara": { base: "#28344A", dark: "#111A2B", light: "#5A6A85" },
  "Ağ": { base: "#F7FAFF", dark: "#BECBDE", light: "#FFFFFF" },
  "Göy": { base: "#2B66CC", dark: "#1A4590", light: "#7BA6EE" },
  "Yaşıl": { base: "#2F8F5B", dark: "#1B5E3A", light: "#6DBB8F" },
  "Bej": { base: "#D9C6A7", dark: "#AE9670", light: "#EEE4D2" },
};

type Art = string | ((c: Shade) => string);

const p = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, stroke: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const phone = (c: Shade, screen: string, wave: string) =>
  `<rect x="32" y="26" width="56" height="114" rx="9" fill="${c.dark}"/><rect x="33.500" y="27.500" width="53" height="111" rx="8" fill="${c.base}"/><rect x="37" y="32" width="46" height="102" rx="4" fill="${screen}"/>` +
  p("M37 98c16-18 28 6 46-16v48a4 4 0 0 1-4 4H41a4 4 0 0 1-4-4Z", wave) + dot(68, 58, 9, "#FFF3DC") + dot(60, 37, 2, c.dark);

export const art: Record<string, Art> = {
  "kend-sudu-3-2":
    p("M32 58 44 36h32l12 22v82H32Z", "#F7FAFF") + p("M76 36 88 58v82H74V58Z", "#D5DEEB") + p("M42 24h36v14H42z", "#2B7BD6") +
    p("M32 92c12-10 20 8 42-2v50H32Z", "#2B7BD6") + p("M74 90c6-3 10-4 14-2v52H74Z", "#1E5FAE") + p("M53 64c7 9 9 12 9 16a9 9 0 0 1-18 0c0-4 2-7 9-16Z", "#2B7BD6"),
  "ag-pendir":
    p("M10 130h100l-8 10H18Z", "#2B7BD6") + p("M20 84h58v46H20z", "#FBFCFF") + p("M20 84 40 66h60L78 84Z", "#FFFFFF") + p("M78 84l22-18v46l-22 18Z", "#CBD6E6") +
    dot(34, 100, 4, "#D5DEEB") + dot(56, 114, 5, "#D5DEEB") + dot(62, 95, 3, "#D5DEEB") + p("M44 60c4-14 18-18 28-14-4 12-16 18-28 14Z", "#2F8F5B") + line("M44 60c8-4 16-8 28-14", "#1B5E3A", 2),
  "qara-cay-iriyarpaq":
    p("M26 44h68v96H26z", "#C8412B") + p("M22 28h76v18H22z", "#9E2F1D") + p("M34 60h52v52H34z", "#FFF3DC") + p("M60 104c-16-8-18-24 0-38 18 14 16 30 0 38Z", "#2F7D4F") +
    line("M60 74v32", "#FFF3DC", 2.5) + p("M34 122h52v5H34z", "#FFB020"),
  "denever-qehve-arabika":
    p("M28 40h64l6 100H22Z", "#6B3F26") + p("M28 28h64v14H28z", "#4A2A18") + p("M34 66h52v44H34z", "#F3E3CC") +
    '<ellipse cx="52" cy="88" rx="9" ry="13" fill="#6B3F26" transform="rotate(-20 52 88)"/><ellipse cx="70" cy="88" rx="9" ry="13" fill="#4A2A18" transform="rotate(20 70 88)"/>' +
    line("M49 79c6 6 0 12 6 18M73 79c-6 6 0 12-6 18", "#F3E3CC", 2) + p("M34 120h52v5H34z", "#FFB020"),
  "findiqli-sokolad":
    p("M28 62h64v78H28z", "#B8301C") + p("M34 30h52v36H34z", "#6B3F26") + p("M37 33h13v13H37zM53.500 33h13v13h-13zM70 33h13v13H70zM37 49h13v13H37zM53.500 49h13v13h-13zM70 49h13v13H70z", "#8A5535") +
    p("M28 62l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6v8H28Z", "#D5DEEB") + dot(60, 100, 16, "#FFF3DC") + p("M60 88c9 6 9 18 0 24-9-6-9-18 0-24Z", "#C98744") + p("M52 92c4-5 12-5 16 0Z", "#6B3F26"),
  "sekersiz-yulaf-pecenyesi":
    p("M22 58h50v82H22z", "#2F8F5B") + p("M22 58l6-8h38l6 8Z", "#1B5E3A") + p("M30 76h34v28H30z", "#FFF3DC") + line("M47 100V82M47 90l-7-6M47 90l7-6M47 97l-7-6M47 97l7-6", "#B07A2E", 2.5) +
    dot(86, 122, 18, "#C98744") + dot(80, 117, 2.500, "#8A5535") + dot(91, 114, 2.500, "#8A5535") + dot(88, 127, 2.500, "#8A5535") + dot(77, 128, 2.500, "#8A5535"),
  "uzundenli-duyu":
    p("M26 46c4 30-4 60 0 94h68c4-34-4-64 0-94Z", "#F3E3CC") + p("M34 32h52l8 14H26Z", "#DCC59E") + line("M34 40h52", "#B8301C", 4) + p("M30 70h60v42H30z", "#2F8F5B") +
    line("M46 98l8-12M58 100l6-14M70 98l4-12", "#FFFFFF", 5),
  "smartfon-nova-x5": (c) => phone(c, "#2B7BD6", "#FFB020"),
  "smartfon-nova-lite": (c) => phone(c, "#2F8F5B", "#F3E3CC"),
  "noutbuk-aero-14":
    '<rect x="20" y="58" width="80" height="62" rx="5" fill="#28344A"/><rect x="25" y="63" width="70" height="52" rx="2" fill="#2B7BD6"/>' +
    p("M25 100c20-18 36 8 70-16v29a2 2 0 0 1-2 2H27a2 2 0 0 1-2-2Z", "#7BA6EE") + dot(78, 77, 6, "#FFF3DC") + p("M6 122h108v8a10 10 0 0 1-10 10H16a10 10 0 0 1-10-10Z", "#BECBDE") + p("M6 122h108v5H6z", "#E4EBF5") + p("M48 122h24v4H48z", "#8FA0BA"),
  "simsiz-qulaqliq-seda-pro": (c) =>
    line("M22 104V72a38 38 0 0 1 76 0v32", c.dark, 10) + line("M22 100V72a38 38 0 0 1 76 0v28", "#FFB020", 4) +
    p("M28 88h14v46H28a14 14 0 0 1-14-14v-18a14 14 0 0 1 14-14Z", c.base) + p("M92 88H78v46h14a14 14 0 0 0 14-14v-18a14 14 0 0 0-14-14Z", c.base) + p("M38 88h10v52H38zM72 88h10v52H72z", c.light === "#FFFFFF" ? "#8FA3C4" : c.light),
  "elektrik-caydani-1-7-l":
    line("M84 58h12a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-8", "#33425E", 9) + p("M32 44h50l10 84H22Z", "#D5DEEB") + p("M33 54 14 48l12 24Z", "#B4C1D6") + p("M66 44h16l10 84H72Z", "#B4C1D6") +
    p("M34 44a24 12 0 0 1 46 0Z", "#33425E") + p("M52 24h10v10H52z", "#33425E") + p("M18 128h78v12H18z", "#33425E") + dot(34, 134, 3, "#FFB020"),
  "blender-800-vt": (c) =>
    p("M36 20h48v9H36z", c.dark) + p("M34 29h52l-7 66H41Z", "#DCE9F7") + p("M38 62h44l-3.500 33h-37Z", "#E0573C") + line("M86 38h12v34h-14", "#BECBDE", 6) + dot(54, 78, 4, "#F29A86") + dot(66, 86, 3, "#F29A86") +
    p("M40 95h40l10 45H30Z", c.base) + p("M30 140l2.500-10h55L90 140Z", c.dark) + dot(60, 114, 8, c.dark) + dot(60, 114, 3, "#FFB020"),
  "saquli-tozsoran":
    line("M82 22 52 112", "#8FA0BA", 6) + line("M84 16h14v14", "#28344A", 7) + p("M66 38l22 7-13 40-22-7Z", "#B8301C") + p("M63 52l20 6-3 9-20-6Z", "#FFB020") + p("M50 84l24 8-4 13-24-8Z", "#28344A") + p("M18 124h58a8 8 0 0 1 8 8v8H12v-8a8 8 0 0 1 6-8Z", "#28344A") + p("M12 134h72v6H12z", "#5A6A85"),
  "pambiq-koynek": (c) =>
    p("M42 34 12 52l12 28 12-6v66h48V74l12 6 12-28-30-18c-4 10-32 10-36 0Z", c.base) + p("M42 34c4 10 32 10 36 0l5 3c-6 15-40 15-46 0Z", c.dark) + line("M36 74V62M84 74V62", c.dark, 2.5) + p("M36 134h48v6H36z", c.dark),
  "cins-salvar-duz-bicim": (c) =>
    p("M34 26h52l8 114H66L60 66l-6 74H26Z", c.base) + p("M34 26h52l1 10H33Z", c.dark) + line("M60 36v24M36 44c8 0 12 4 12 12M84 44c-8 0-12 4-12 12", c.light, 2) + line("M42 60l-5 72M78 60l5 72", c.dark, 1.5) + dot(60, 31, 2.500, "#FFB020"),
  "trikotaj-don": (c) =>
    p("M44 22 26 36l6 34 11-3 2 14-17 59h64L75 81l2-14 11 3 6-34-18-14c-3 9-29 9-32 0Z", c.base) + p("M44 22c3 9 29 9 32 0l4 3c-5 14-35 14-40 0Z", c.dark) + p("M44 78h32v7H44z", c.dark) + line("M50 94l-7 40M60 94v40M70 94l7 40", c.dark, 2),
  "usaq-godekcesi": (c) =>
    p("M42 32a18 18 0 0 1 36 0l4 10H38Z", c.dark) + p("M40 40 14 58l8 62 16-3v23h44v-23l16 3 8-62-26-18Z", c.base) + p("M50 40a10 8 0 0 1 20 0l-10 9Z", "#FFF3DC") + line("M60 50v88", "#FFB020", 3) + line("M38 72v44M82 72v44", c.dark, 2.5) + line("M38 92h44M38 114h44", c.dark, 2) + p("M38 134h44v6H38z", c.dark),
  "cuqun-tava":
    p("M8 112h70v6a22 22 0 0 1-22 22H30a22 22 0 0 1-22-22Z", "#28344A") + p("M4 106h78v8H4z", "#111A2B") + line("M80 110 112 96", "#5A6A85", 8) + line("M24 98c-6-8 6-12 0-20M43 98c-6-8 6-12 0-20M62 98c-6-8 6-12 0-20", "#BECBDE", 3.5),
  "armudu-stekan-desti-6-eded":
    p("M38 40h44c0 22-12 26-12 42s12 18 12 34a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14c0-16 12-18 12-34S38 62 38 40Z", "#DCE9F7") + p("M41 56h38c-3 12-9 16-9 26s12 18 12 34a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14c0-16 12-18 12-34s-6-14-9-26Z", "#B4481C") +
    line("M46 112c0-10 9-14 10-26", "#E58A4E", 4) + p("M12 130h96l-10 10H22Z", "#F7FAFF") + p("M12 130h96l-3 3H15Z", "#FFB020"),
  "yataq-desti-ranfors": (c) =>
    p("M8 58h104v82h-8v-8H16v8H8Z", "#8A5535") + p("M8 40h8v100H8zM104 40h8v100h-8z", "#6B3F26") + '<rect x="20" y="72" width="36" height="22" rx="8" fill="' + c.light + '"/><rect x="64" y="72" width="36" height="22" rx="8" fill="' + c.light + '"/>' +
    p("M16 90h88v38H16z", c.base) + p("M16 90h88v10H16z", c.dark) + line("M30 108v12M50 108v12M70 108v12M90 108v12", c.dark, 3),
  "taxta-kublar-50-eded":
    p("M14 98h42v42H14z", "#E0573C") + p("M62 98h42v42H62z", "#2B7BD6") + p("M38 54h42v42H38z", "#FFB020") + p("M32 108h6v22h-6zM24 116h22v6H24z", "#FFF3DC") + dot(83, 119, 11, "#FFF3DC") + p("m59 63 11 24H48Z", "#FFF3DC") + p("m40 52 19-24 19 24Z", "#2F8F5B"),
  "mekteb-cantasi": (c) =>
    line("M46 38V28a14 10 0 0 1 28 0v10", c.dark, 6) + p("M24 72a36 38 0 0 1 72 0v58a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10Z", c.base) + p("M34 92h52v38H34z", c.dark) + p("M34 92h52v4H34z", c.light) + p("M56 98h8v14h-8z", "#FFB020") + line("M40 66h40", c.dark, 4),
};
