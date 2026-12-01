/**
 * 地域（1次細分区）定義。
 * ID と地点名は https://weather.tsukumijima.net/primary_area.xml （142 地点）に準拠する。
 */

/** 気候区分（気温の基準値の算出に使う） */
export type Climate = "subarctic" | "tohoku" | "temperate" | "warm" | "subtropical";

export interface Area {
  /** 6 桁の地域 ID */
  id: string;
  /** 地点名（location.city） */
  city: string;
  /** 一次細分区名（location.district） */
  district: string;
  /** 都道府県名（location.prefecture） */
  prefecture: string;
  /** 地方名（location.area） */
  area: string;
  /** 発表官署（publishingOffice） */
  publishingOffice: string;
  /** 気象庁ページ URL の area_code */
  officeCode: string;
  /** 海に面していない（detail.wave が null になる）地域 */
  inland: boolean;
  climate: Climate;
}

interface PrefDef {
  prefecture: string;
  area: string;
  publishingOffice: string;
  officeCode: string;
  climate: Climate;
  /** 県全体が内陸 */
  inland?: boolean;
  /** [id, city, district, 内陸なら true] */
  cities: [string, string, string, boolean?][];
}

const PREFS: PrefDef[] = [
  { prefecture: "北海道", area: "北海道", publishingOffice: "稚内地方気象台", officeCode: "011000", climate: "subarctic",
    cities: [["011000", "稚内", "宗谷地方"]] },
  { prefecture: "北海道", area: "北海道", publishingOffice: "旭川地方気象台", officeCode: "012000", climate: "subarctic",
    cities: [["012010", "旭川", "上川地方", true], ["012020", "留萌", "留萌地方"]] },
  { prefecture: "北海道", area: "北海道", publishingOffice: "網走地方気象台", officeCode: "013000", climate: "subarctic",
    cities: [["013010", "網走", "網走地方"], ["013020", "北見", "北見地方"], ["013030", "紋別", "紋別地方"]] },
  { prefecture: "北海道", area: "北海道", publishingOffice: "釧路地方気象台", officeCode: "014100", climate: "subarctic",
    cities: [["014010", "根室", "根室地方"], ["014020", "釧路", "釧路地方"], ["014030", "帯広", "十勝地方"]] },
  { prefecture: "北海道", area: "北海道", publishingOffice: "室蘭地方気象台", officeCode: "015000", climate: "subarctic",
    cities: [["015010", "室蘭", "胆振地方"], ["015020", "浦河", "日高地方"]] },
  { prefecture: "北海道", area: "北海道", publishingOffice: "札幌管区気象台", officeCode: "016000", climate: "subarctic",
    cities: [["016010", "札幌", "石狩地方"], ["016020", "岩見沢", "空知地方", true], ["016030", "倶知安", "後志地方"]] },
  { prefecture: "北海道", area: "北海道", publishingOffice: "函館地方気象台", officeCode: "017000", climate: "subarctic",
    cities: [["017010", "函館", "渡島地方"], ["017020", "江差", "檜山地方"]] },
  { prefecture: "青森県", area: "東北", publishingOffice: "青森地方気象台", officeCode: "020000", climate: "tohoku",
    cities: [["020010", "青森", "津軽"], ["020020", "むつ", "下北"], ["020030", "八戸", "三八上北"]] },
  { prefecture: "岩手県", area: "東北", publishingOffice: "盛岡地方気象台", officeCode: "030000", climate: "tohoku",
    cities: [["030010", "盛岡", "内陸", true], ["030020", "宮古", "沿岸北部"], ["030030", "大船渡", "沿岸南部"]] },
  { prefecture: "宮城県", area: "東北", publishingOffice: "仙台管区気象台", officeCode: "040000", climate: "tohoku",
    cities: [["040010", "仙台", "東部"], ["040020", "白石", "西部", true]] },
  { prefecture: "秋田県", area: "東北", publishingOffice: "秋田地方気象台", officeCode: "050000", climate: "tohoku",
    cities: [["050010", "秋田", "沿岸"], ["050020", "横手", "内陸", true]] },
  { prefecture: "山形県", area: "東北", publishingOffice: "山形地方気象台", officeCode: "060000", climate: "tohoku",
    cities: [["060010", "山形", "村山", true], ["060020", "米沢", "置賜", true], ["060030", "酒田", "庄内"], ["060040", "新庄", "最上", true]] },
  { prefecture: "福島県", area: "東北", publishingOffice: "福島地方気象台", officeCode: "070000", climate: "tohoku",
    cities: [["070010", "福島", "中通り", true], ["070020", "小名浜", "浜通り"], ["070030", "若松", "会津", true]] },
  { prefecture: "茨城県", area: "関東甲信", publishingOffice: "水戸地方気象台", officeCode: "080000", climate: "temperate",
    cities: [["080010", "水戸", "北部"], ["080020", "土浦", "南部"]] },
  { prefecture: "栃木県", area: "関東甲信", publishingOffice: "宇都宮地方気象台", officeCode: "090000", climate: "temperate", inland: true,
    cities: [["090010", "宇都宮", "南部"], ["090020", "大田原", "北部"]] },
  { prefecture: "群馬県", area: "関東甲信", publishingOffice: "前橋地方気象台", officeCode: "100000", climate: "temperate", inland: true,
    cities: [["100010", "前橋", "南部"], ["100020", "みなかみ", "北部"]] },
  { prefecture: "埼玉県", area: "関東甲信", publishingOffice: "熊谷地方気象台", officeCode: "110000", climate: "temperate", inland: true,
    cities: [["110010", "さいたま", "南部"], ["110020", "熊谷", "北部"], ["110030", "秩父", "秩父地方"]] },
  { prefecture: "千葉県", area: "関東甲信", publishingOffice: "銚子地方気象台", officeCode: "120000", climate: "temperate",
    cities: [["120010", "千葉", "北西部"], ["120020", "銚子", "北東部"], ["120030", "館山", "南部"]] },
  { prefecture: "東京都", area: "関東甲信", publishingOffice: "気象庁", officeCode: "130000", climate: "temperate",
    cities: [["130010", "東京", "東京地方"], ["130020", "大島", "伊豆諸島北部"], ["130030", "八丈島", "伊豆諸島南部"]] },
  { prefecture: "東京都", area: "関東甲信", publishingOffice: "気象庁", officeCode: "130000", climate: "subtropical",
    cities: [["130040", "父島", "小笠原諸島"]] },
  { prefecture: "神奈川県", area: "関東甲信", publishingOffice: "横浜地方気象台", officeCode: "140000", climate: "temperate",
    cities: [["140010", "横浜", "東部"], ["140020", "小田原", "西部"]] },
  { prefecture: "新潟県", area: "北陸", publishingOffice: "新潟地方気象台", officeCode: "150000", climate: "tohoku",
    cities: [["150010", "新潟", "下越"], ["150020", "長岡", "中越"], ["150030", "高田", "上越"], ["150040", "相川", "佐渡"]] },
  { prefecture: "富山県", area: "北陸", publishingOffice: "富山地方気象台", officeCode: "160000", climate: "temperate",
    cities: [["160010", "富山", "東部"], ["160020", "伏木", "西部"]] },
  { prefecture: "石川県", area: "北陸", publishingOffice: "金沢地方気象台", officeCode: "170000", climate: "temperate",
    cities: [["170010", "金沢", "加賀"], ["170020", "輪島", "能登"]] },
  { prefecture: "福井県", area: "北陸", publishingOffice: "福井地方気象台", officeCode: "180000", climate: "temperate",
    cities: [["180010", "福井", "嶺北"], ["180020", "敦賀", "嶺南"]] },
  { prefecture: "山梨県", area: "関東甲信", publishingOffice: "甲府地方気象台", officeCode: "190000", climate: "temperate", inland: true,
    cities: [["190010", "甲府", "中・西部"], ["190020", "河口湖", "東部・富士五湖"]] },
  { prefecture: "長野県", area: "関東甲信", publishingOffice: "長野地方気象台", officeCode: "200000", climate: "tohoku", inland: true,
    cities: [["200010", "長野", "北部"], ["200020", "松本", "中部"], ["200030", "飯田", "南部"]] },
  { prefecture: "岐阜県", area: "東海", publishingOffice: "岐阜地方気象台", officeCode: "210000", climate: "temperate", inland: true,
    cities: [["210010", "岐阜", "美濃地方"], ["210020", "高山", "飛騨地方"]] },
  { prefecture: "静岡県", area: "東海", publishingOffice: "静岡地方気象台", officeCode: "220000", climate: "warm",
    cities: [["220010", "静岡", "中部"], ["220020", "網代", "伊豆"], ["220030", "三島", "東部"], ["220040", "浜松", "西部"]] },
  { prefecture: "愛知県", area: "東海", publishingOffice: "名古屋地方気象台", officeCode: "230000", climate: "temperate",
    cities: [["230010", "名古屋", "西部"], ["230020", "豊橋", "東部"]] },
  { prefecture: "三重県", area: "東海", publishingOffice: "津地方気象台", officeCode: "240000", climate: "temperate",
    cities: [["240010", "津", "北中部"], ["240020", "尾鷲", "南部"]] },
  { prefecture: "滋賀県", area: "近畿", publishingOffice: "彦根地方気象台", officeCode: "250000", climate: "temperate", inland: true,
    cities: [["250010", "大津", "南部"], ["250020", "彦根", "北部"]] },
  { prefecture: "京都府", area: "近畿", publishingOffice: "京都地方気象台", officeCode: "260000", climate: "temperate",
    cities: [["260010", "京都", "南部", true], ["260020", "舞鶴", "北部"]] },
  { prefecture: "大阪府", area: "近畿", publishingOffice: "大阪管区気象台", officeCode: "270000", climate: "warm",
    cities: [["270000", "大阪", "大阪府"]] },
  { prefecture: "兵庫県", area: "近畿", publishingOffice: "神戸地方気象台", officeCode: "280000", climate: "warm",
    cities: [["280010", "神戸", "南部"], ["280020", "豊岡", "北部"]] },
  { prefecture: "奈良県", area: "近畿", publishingOffice: "奈良地方気象台", officeCode: "290000", climate: "temperate", inland: true,
    cities: [["290010", "奈良", "北部"], ["290020", "風屋", "南部"]] },
  { prefecture: "和歌山県", area: "近畿", publishingOffice: "和歌山地方気象台", officeCode: "300000", climate: "warm",
    cities: [["300010", "和歌山", "北部"], ["300020", "潮岬", "南部"]] },
  { prefecture: "鳥取県", area: "中国", publishingOffice: "鳥取地方気象台", officeCode: "310000", climate: "temperate",
    cities: [["310010", "鳥取", "東部"], ["310020", "米子", "西部"]] },
  { prefecture: "島根県", area: "中国", publishingOffice: "松江地方気象台", officeCode: "320000", climate: "temperate",
    cities: [["320010", "松江", "東部"], ["320020", "浜田", "西部"], ["320030", "西郷", "隠岐"]] },
  { prefecture: "岡山県", area: "中国", publishingOffice: "岡山地方気象台", officeCode: "330000", climate: "warm",
    cities: [["330010", "岡山", "南部"], ["330020", "津山", "北部", true]] },
  { prefecture: "広島県", area: "中国", publishingOffice: "広島地方気象台", officeCode: "340000", climate: "warm",
    cities: [["340010", "広島", "南部"], ["340020", "庄原", "北部", true]] },
  { prefecture: "山口県", area: "中国", publishingOffice: "下関地方気象台", officeCode: "350000", climate: "warm",
    cities: [["350010", "下関", "西部"], ["350020", "山口", "中部"], ["350030", "柳井", "東部"], ["350040", "萩", "北部"]] },
  { prefecture: "徳島県", area: "四国", publishingOffice: "徳島地方気象台", officeCode: "360000", climate: "warm",
    cities: [["360010", "徳島", "北部"], ["360020", "日和佐", "南部"]] },
  { prefecture: "香川県", area: "四国", publishingOffice: "高松地方気象台", officeCode: "370000", climate: "warm",
    cities: [["370000", "高松", "香川県"]] },
  { prefecture: "愛媛県", area: "四国", publishingOffice: "松山地方気象台", officeCode: "380000", climate: "warm",
    cities: [["380010", "松山", "中予"], ["380020", "新居浜", "東予"], ["380030", "宇和島", "南予"]] },
  { prefecture: "高知県", area: "四国", publishingOffice: "高知地方気象台", officeCode: "390000", climate: "warm",
    cities: [["390010", "高知", "中部"], ["390020", "室戸岬", "東部"], ["390030", "清水", "西部"]] },
  { prefecture: "福岡県", area: "九州", publishingOffice: "福岡管区気象台", officeCode: "400000", climate: "warm",
    cities: [["400010", "福岡", "福岡地方"], ["400020", "八幡", "北九州地方"], ["400030", "飯塚", "筑豊地方"], ["400040", "久留米", "筑後地方"]] },
  { prefecture: "佐賀県", area: "九州", publishingOffice: "佐賀地方気象台", officeCode: "410000", climate: "warm",
    cities: [["410010", "佐賀", "南部"], ["410020", "伊万里", "北部"]] },
  { prefecture: "長崎県", area: "九州", publishingOffice: "長崎地方気象台", officeCode: "420000", climate: "warm",
    cities: [["420010", "長崎", "南部"], ["420020", "佐世保", "北部"], ["420030", "厳原", "対馬地方"], ["420040", "福江", "五島"]] },
  { prefecture: "熊本県", area: "九州", publishingOffice: "熊本地方気象台", officeCode: "430000", climate: "warm",
    cities: [["430010", "熊本", "熊本地方"], ["430020", "阿蘇乙姫", "阿蘇地方", true], ["430030", "牛深", "天草・芦北地方"], ["430040", "人吉", "球磨地方", true]] },
  { prefecture: "大分県", area: "九州", publishingOffice: "大分地方気象台", officeCode: "440000", climate: "warm",
    cities: [["440010", "大分", "中部"], ["440020", "中津", "北部"], ["440030", "日田", "西部", true], ["440040", "佐伯", "南部"]] },
  { prefecture: "宮崎県", area: "九州", publishingOffice: "宮崎地方気象台", officeCode: "450000", climate: "warm",
    cities: [["450010", "宮崎", "南部平野部"], ["450020", "延岡", "北部平野部"], ["450030", "都城", "南部山沿い", true], ["450040", "高千穂", "北部山沿い", true]] },
  { prefecture: "鹿児島県", area: "九州", publishingOffice: "鹿児島地方気象台", officeCode: "460100", climate: "warm",
    cities: [["460010", "鹿児島", "薩摩地方"], ["460020", "鹿屋", "大隅地方"], ["460030", "種子島", "種子島・屋久島地方"]] },
  { prefecture: "鹿児島県", area: "九州", publishingOffice: "名瀬測候所", officeCode: "460040", climate: "subtropical",
    cities: [["460040", "名瀬", "奄美地方"]] },
  { prefecture: "沖縄県", area: "沖縄", publishingOffice: "沖縄気象台", officeCode: "471000", climate: "subtropical",
    cities: [["471010", "那覇", "本島中南部"], ["471020", "名護", "本島北部"], ["471030", "久米島", "久米島"]] },
  { prefecture: "沖縄県", area: "沖縄", publishingOffice: "南大東島地方気象台", officeCode: "472000", climate: "subtropical",
    cities: [["472000", "南大東", "大東島地方"]] },
  { prefecture: "沖縄県", area: "沖縄", publishingOffice: "宮古島地方気象台", officeCode: "473000", climate: "subtropical",
    cities: [["473000", "宮古島", "宮古島地方"]] },
  { prefecture: "沖縄県", area: "沖縄", publishingOffice: "石垣島地方気象台", officeCode: "474000", climate: "subtropical",
    cities: [["474010", "石垣島", "石垣島地方"], ["474020", "与那国島", "与那国島地方"]] },
];

export const AREAS: readonly Area[] = PREFS.flatMap((p) =>
  p.cities.map(([id, city, district, inland]) => ({
    id,
    city,
    district,
    prefecture: p.prefecture,
    area: p.area,
    publishingOffice: p.publishingOffice,
    officeCode: p.officeCode,
    inland: p.inland === true || inland === true,
    climate: p.climate,
  })),
);

const AREA_MAP = new Map(AREAS.map((a) => [a.id, a]));

/** 地域 ID から地点情報を引く。未定義なら undefined */
export function findArea(id: string): Area | undefined {
  return AREA_MAP.get(id);
}
