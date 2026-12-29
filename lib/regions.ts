import { countryNameJa } from "@/lib/countries";

/**
 * 国コード -> 地域名。ナビバーの「国から探す」ツリーと、検索フォームのセレクトボックスの見出し（optgroup）で使う。
 * 地域ごとに国コードを並べている。どの地域にも入っていない国コードは「その他」になる。
 * アフガニスタンは国連の地域区分に合わせて南アジア、イランは西アジア・中東に入れている。
 */
const REGION_CODES: Record<string, string[]> = {
  東アジア: ["JP", "KR", "KP", "CN", "HK", "MO", "TW", "MN"],
  東南アジア: ["BN", "KH", "ID", "LA", "MY", "MM", "PH", "SG", "TH", "TL", "VN"],
  南アジア: ["AF", "BD", "BT", "IN", "LK", "MV", "NP", "PK"],
  中央アジア: ["KZ", "KG", "TJ", "TM", "UZ"],
  コーカサス: ["AM", "AZ", "GE"],
  "西アジア・中東": [
    "AE", "BH", "CY", "IL", "IQ", "IR", "JO", "KW", "LB", "OM", "PS", "QA", "SA", "SY", "TR", "YE",
  ],
  ヨーロッパ: [
    "AD", "AL", "AT", "AX", "BA", "BE", "BG", "BY", "CH", "CZ", "DE", "DK", "EE", "ES", "FI", "FO",
    "FR", "GB", "GG", "GI", "GR", "HR", "HU", "IE", "IM", "IS", "IT", "JE", "LI", "LT", "LU", "LV",
    "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL", "PT", "RO", "RS", "RU", "SE", "SI", "SJ", "SK",
    "SM", "UA", "VA", "XK",
  ],
  アフリカ: [
    "AO", "BF", "BI", "BJ", "BW", "CD", "CF", "CG", "CI", "CM", "CV", "DJ", "DZ", "EG", "EH", "ER",
    "ET", "GA", "GH", "GM", "GN", "GQ", "GW", "KE", "KM", "LR", "LS", "LY", "MA", "MG", "ML", "MR",
    "MU", "MW", "MZ", "NA", "NE", "NG", "RE", "RW", "SC", "SD", "SL", "SN", "SO", "SS", "ST", "SZ",
    "TD", "TG", "TN", "TZ", "UG", "YT", "ZA", "ZM", "ZW",
  ],
  北米: ["US", "CA", "GL", "BM", "PM"],
  中南米: [
    "AG", "AI", "AR", "AW", "BB", "BL", "BO", "BQ", "BR", "BS", "BZ", "CL", "CO", "CR", "CU", "CW",
    "DM", "DO", "EC", "FK", "GD", "GF", "GP", "GT", "GY", "HN", "HT", "JM", "KN", "KY", "LC", "MF",
    "MQ", "MS", "MX", "NI", "PA", "PE", "PR", "PY", "SR", "SV", "SX", "TC", "TT", "UY", "VC", "VE",
    "VG", "VI",
  ],
  オセアニア: [
    "AS", "AU", "CK", "FJ", "FM", "GU", "KI", "MH", "MP", "NC", "NF", "NR", "NU", "NZ", "PF", "PG",
    "PN", "PW", "SB", "TK", "TO", "TV", "VU", "WF", "WS",
  ],
};

const REGION_JA: Record<string, string> = Object.fromEntries(
  Object.entries(REGION_CODES).flatMap(([region, codes]) => codes.map((code) => [code, region])),
);

/** 表示順（この配列にない地域名は、「その他」の前に五十音順で並ぶ。「その他」は常に末尾）。 */
const REGION_ORDER = Object.keys(REGION_CODES);

const OTHER = "その他";

export function regionJa(code: string): string {
  return REGION_JA[code.toUpperCase()] ?? OTHER;
}

/** 国コードの一覧を地域ごとにグルーピングする。地域の順は REGION_ORDER、地域の中は日本語名の五十音順。 */
export function groupByRegion(codes: string[]): { region: string; codes: string[] }[] {
  const byName = (a: string, b: string) => countryNameJa(a).localeCompare(countryNameJa(b), "ja");
  const map = new Map<string, string[]>();
  for (const code of codes) {
    const region = regionJa(code);
    (map.get(region) ?? map.set(region, []).get(region)!).push(code);
  }
  const rank = (region: string) => {
    if (region === OTHER) return Number.MAX_SAFE_INTEGER;
    const i = REGION_ORDER.indexOf(region);
    return i === -1 ? REGION_ORDER.length : i;
  };
  return Array.from(map.entries())
    .map(([region, list]) => ({ region, codes: list.sort(byName) }))
    .sort((a, b) => rank(a.region) - rank(b.region) || a.region.localeCompare(b.region, "ja"));
}
