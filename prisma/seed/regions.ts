import type { DeliveryZone, RegionType } from "../../src/generated/prisma/client";

export type RegionSeed = { name: string; type: RegionType; zone: DeliveryZone; children?: string[] };

const make = (type: RegionType, zone: DeliveryZone, names: string[]): RegionSeed[] =>
  names.map((name) => ({ name, type, zone }));

/**
 * Azərbaycanın şəhər və rayonları. Eyni adlı şəhər və rayon (Lənkəran, Şəki,
 * Yevlax) çatdırılma üçün bir sətirdə birləşdirilib, ona görə siyahı 75 sətirdir
 * (+ Bakının 12 daxili rayonu).
 */
export const regions: RegionSeed[] = [
  {
    name: "Bakı",
    type: "CITY",
    zone: "BAKU",
    children: [
      "Binəqədi", "Xətai", "Xəzər", "Qaradağ", "Nərimanov", "Nəsimi",
      "Nizami", "Pirallahı", "Sabunçu", "Səbail", "Suraxanı", "Yasamal",
    ],
  },
  ...make("CITY", "REGIONS", [
    "Sumqayıt", "Gəncə", "Mingəçevir", "Şirvan", "Naftalan", "Xankəndi", "Lənkəran", "Şəki", "Yevlax",
  ]),
  ...make("CITY", "NAKHCHIVAN", ["Naxçıvan"]),
  ...make("DISTRICT", "NAKHCHIVAN", ["Babək", "Culfa", "Kəngərli", "Ordubad", "Sədərək", "Şahbuz", "Şərur"]),
  ...make("DISTRICT", "REGIONS", [
    "Abşeron", "Ağcabədi", "Ağdam", "Ağdaş", "Ağdərə", "Ağstafa", "Ağsu", "Astara",
    "Balakən", "Beyləqan", "Bərdə", "Biləsuvar", "Cəbrayıl", "Cəlilabad", "Daşkəsən",
    "Füzuli", "Gədəbəy", "Goranboy", "Göyçay", "Göygöl", "Hacıqabul", "Xaçmaz", "Xızı",
    "Xocalı", "Xocavənd", "İmişli", "İsmayıllı", "Kəlbəcər", "Kürdəmir", "Qax", "Qazax",
    "Qəbələ", "Qobustan", "Quba", "Qubadlı", "Qusar", "Laçın", "Lerik", "Masallı",
    "Neftçala", "Oğuz", "Saatlı", "Sabirabad", "Salyan", "Samux", "Siyəzən", "Şabran",
    "Şamaxı", "Şəmkir", "Şuşa", "Tərtər", "Tovuz", "Ucar", "Yardımlı", "Zaqatala",
    "Zəngilan", "Zərdab",
  ]),
];
