import type { LevelSlug } from "./types";

export type Motif =
  | "tower" | "ship" | "buddha" | "castle" | "hakone" | "onsen" | "tea" | "eel" | "lake" | "pagoda" | "deer" | "takoyaki"
  | "port" | "peach" | "momiji" | "torii" | "ramen" | "shrine" | "akabeko" | "star" | "pine" | "lotus" | "bell" | "akita" | "apple"
  | "lantern" | "snow" | "bear" | "fuji"
  | "panda" | "game" | "loco" | "bullet" | "tai" | "crepe" | "city" | "owl" | "mochi" | "cat"
  | "monkey" | "jade" | "trolley" | "squid" | "kotoji" | "kabuki" | "dino";
export type Station = { ja: string; kana: string; vi: string; motif: Motif; note: string };
export type Line = {
  slug: LevelSlug; level: 5 | 4 | 3 | 2 | 1; name: string; ja: string; route: string; blurb: string; stations: Station[];
  /** Số ga cuối tuyến dành riêng cho bài bổ sung. */
  extraStations?: number;
  /** Số ga đầu tuyến dành riêng cho bảng chữ cái. */
  kanaStations?: number;
};

const s = (ja: string, kana: string, vi: string, motif: Motif, note: string): Station => ({ ja, kana, vi, motif, note });

/** Mỗi cấp độ là một tuyến tàu, mỗi chặng (khoảng 10 bài) là một ga. */
export const LINES: Line[] = [
  {
    slug: "n5", level: 5, name: "N5", ja: "山手線", route: "Ueno → Nippori", kanaStations: 4,
    blurb: "Bắt đầu từ con số không: bảng chữ cái, từ và câu đầu tiên",
    stations: [
      s("上野", "うえの", "Ueno", "panda", "Công viên Ueno có sở thú, bảo tàng và rất nhiều hoa anh đào."),
      s("秋葉原", "あきはばら", "Akihabara", "game", "Khu phố điện tử, trò chơi và anime."),
      s("新橋", "しんばし", "Shimbashi", "loco", "Trước ga trưng bày một đầu máy hơi nước. Tuyến đường sắt đầu tiên của Nhật khởi hành từ vùng này năm 1872."),
      s("浜松町", "はままつちょう", "Hamamatsucho", "tower", "Xuống đây là đi bộ được tới Tháp Tokyo, cũng là chỗ đổi tàu một ray ra sân bay Haneda."),
      s("品川", "しながわ", "Shinagawa", "bullet", "Cửa ngõ phía nam Tokyo, nơi tàu Shinkansen dừng đón khách."),
      s("恵比寿", "えびす", "Ebisu", "tai", "Tên ga đến từ bia Yebisu, đặt theo Ebisu, vị thần may mắn ôm cá tráp."),
      s("渋谷", "しぶや", "Shibuya", "akita", "Có ngã tư đông người nổi tiếng và tượng chú chó Hachiko chờ chủ."),
      s("原宿", "はらじゅく", "Harajuku", "crepe", "Phố Takeshita bán bánh crepe, ngay bên kia ga là rừng cây của đền Meiji."),
      s("新宿", "しんじゅく", "Shinjuku", "city", "Một trong những nhà ga đông khách nhất thế giới, giữa rừng nhà cao tầng."),
      s("池袋", "いけぶくろ", "Ikebukuro", "owl", "Trong ga có tượng cú Ikefukuro, chỗ hẹn quen thuộc của mọi người."),
      s("巣鴨", "すがも", "Sugamo", "mochi", "Phố mua sắm được các cụ yêu thích, có món bánh daifuku muối."),
      s("日暮里", "にっぽり", "Nippori", "cat", "Khu phố cổ Yanaka gần ga nổi tiếng nhiều mèo, họ hàng của Neko-chan! Ga cuối của tuyến N5."),
    ],
  },
  {
    slug: "n4", level: 4, name: "N4", ja: "北陸", route: "Nagano → Tsuruga",
    blurb: "Nói được nhiều hơn: chia thể động từ, cho nhận, kính ngữ đầu tiên",
    stations: [
      s("長野", "ながの", "Nagano", "monkey", "Vùng núi từng tổ chức Thế vận hội mùa đông 1998, có đàn khỉ tuyết thích ngâm suối nước nóng."),
      s("糸魚川", "いといがわ", "Itoigawa", "jade", "Xứ sở ngọc bích, đôi khi nhặt được đá ngọc ngay trên bãi biển."),
      s("宇奈月", "うなづき", "Unazuki", "trolley", "Tàu nhỏ không cửa sổ chạy từ đây vào hẻm núi Kurobe."),
      s("富山", "とやま", "Toyama", "squid", "Mùa xuân, mực đom đóm phát sáng xanh trong vịnh Toyama."),
      s("高岡", "たかおか", "Takaoka", "buddha", "Thành phố của nghề đúc đồng, có tượng Đại Phật bằng đồng giữa phố."),
      s("金沢", "かなざわ", "Kanazawa", "kotoji", "Vườn Kenrokuen có đèn đá hai chân soi bóng xuống hồ. Nơi đây cũng nổi tiếng với vàng lá."),
      s("小松", "こまつ", "Komatsu", "kabuki", "Bối cảnh của vở kabuki nổi tiếng Kanjincho, kể chuyện Benkei ở cửa ải Ataka."),
      s("福井", "ふくい", "Fukui", "dino", "Vùng tìm được nhiều hóa thạch khủng long nhất Nhật Bản, trước ga có cả khủng long cử động."),
      s("敦賀", "つるが", "Tsuruga", "torii", "Đền Kehi có cổng torii gỗ rất lớn. Ga cuối của tuyến N4, cũng là ga cuối của Shinkansen Hokuriku."),
    ],
  },
  {
    slug: "n3", level: 3, name: "N3", ja: "東海道", route: "Tokyo → Kyoto",
    blurb: "Nền tảng trung cấp: đời sống, công việc, học tập",
    stations: [
      s("東京", "とうきょう", "Tokyo", "tower", "Tháp Tokyo cao 333 m, sơn màu cam và trắng."),
      s("横浜", "よこはま", "Yokohama", "ship", "Thành phố cảng có khu phố Tàu lớn nhất Nhật Bản."),
      s("鎌倉", "かまくら", "Kamakura", "buddha", "Nổi tiếng với tượng Đại Phật bằng đồng ngồi ngoài trời."),
      s("小田原", "おだわら", "Odawara", "castle", "Thành Odawara là căn cứ của gia tộc Hojo thời Chiến Quốc."),
      s("箱根", "はこね", "Hakone", "hakone", "Cổng torii bên hồ Ashi, trời quang sẽ thấy núi Phú Sĩ."),
      s("熱海", "あたみ", "Atami", "onsen", "Tên ga nghĩa là “biển nóng”: vùng suối nước nóng lâu đời."),
      s("静岡", "しずおか", "Shizuoka", "tea", "Một trong những vùng trồng trà xanh lớn nhất Nhật Bản."),
      s("浜松", "はままつ", "Hamamatsu", "eel", "Quê hương của món lươn nướng và nhiều hãng nhạc cụ."),
      s("名古屋", "なごや", "Nagoya", "castle", "Nóc thành Nagoya có đôi cá shachihoko bằng vàng."),
      s("犬山", "いぬやま", "Inuyama", "castle", "Tên ga nghĩa là “núi chó”, Neko-chan hơi run! Có tháp thành cổ là quốc bảo."),
      s("大津", "おおつ", "Otsu", "lake", "Nằm bên hồ Biwa, hồ lớn nhất Nhật Bản."),
      s("京都", "きょうと", "Kyoto", "pagoda", "Cố đô hơn một nghìn năm, ga cuối của tuyến N3."),
    ],
  },
  {
    slug: "n2", level: 2, name: "N2", ja: "山陽・九州", route: "Nara → Kagoshima", extraStations: 5,
    blurb: "Trung cao cấp: báo chí, công sở, kính ngữ",
    stations: [
      s("奈良", "なら", "Nara", "deer", "Hươu ở công viên Nara biết cúi đầu xin bánh."),
      s("大阪", "おおさか", "Osaka", "takoyaki", "Được gọi là “căn bếp của thiên hạ”, thử takoyaki nhé."),
      s("神戸", "こうべ", "Kobe", "port", "Thành phố cảng nằm giữa biển và núi Rokko."),
      s("姫路", "ひめじ", "Himeji", "castle", "Thành Himeji còn có tên “Thành Hạc Trắng”."),
      s("岡山", "おかやま", "Okayama", "peach", "Vùng đất của đào trắng và truyền thuyết Momotaro."),
      s("広島", "ひろしま", "Hiroshima", "momiji", "Món quà quen thuộc là bánh momiji hình lá phong."),
      s("宮島", "みやじま", "Miyajima", "torii", "Khi triều lên, cổng torii lớn như nổi trên mặt biển."),
      s("福岡", "ふくおか", "Fukuoka", "ramen", "Cửa ngõ đảo Kyushu, nghỉ chân bằng một bát ramen Hakata."),
      s("佐賀", "さが", "Saga", "tea", "Quê hương của gốm sứ Arita, dùng làm bát đĩa và chén trà."),
      s("長崎", "ながさき", "Nagasaki", "lantern", "Lễ hội đèn lồng Nagasaki diễn ra vào dịp Tết âm lịch."),
      s("熊本", "くまもと", "Kumamoto", "castle", "Thành Kumamoto nổi tiếng với tường đá cong dốc đứng."),
      s("別府", "べっぷ", "Beppu", "onsen", "Một trong những vùng suối nước nóng dồi dào nhất Nhật Bản."),
      s("鹿児島", "かごしま", "Kagoshima", "fuji", "Nhìn ra núi lửa Sakurajima, ga cuối của tuyến N2."),
    ],
  },
  {
    slug: "n1", level: 1, name: "N1", ja: "奥州道", route: "Nikko → Shiretoko",
    blurb: "Cao cấp: chính trị, học thuật, thành ngữ",
    stations: [
      s("日光", "にっこう", "Nikko", "shrine", "Có đền Toshogu và bộ ba chú khỉ không nhìn, không nghe, không nói."),
      s("会津", "あいづ", "Aizu", "akabeko", "Quê hương của akabeko, chú bò đỏ lắc đầu cầu may."),
      s("仙台", "せんだい", "Sendai", "star", "Lễ hội Tanabata Sendai diễn ra vào tháng 8."),
      s("松島", "まつしま", "Matsushima", "pine", "Một trong ba thắng cảnh Nhật Bản, với hàng trăm đảo thông."),
      s("平泉", "ひらいずみ", "Hiraizumi", "lotus", "Có Kim Sắc Đường dát vàng của chùa Chuson."),
      s("盛岡", "もりおか", "Morioka", "bell", "Nổi tiếng với ấm sắt Nambu và chuông gió."),
      s("秋田", "あきた", "Akita", "akita", "Quê hương của giống chó Akita, Neko-chan xin phép đi nhẹ nói khẽ."),
      s("青森", "あおもり", "Aomori", "apple", "Tỉnh trồng nhiều táo nhất Nhật Bản, có lễ hội Nebuta."),
      s("函館", "はこだて", "Hakodate", "star", "Có pháo đài Goryokaku hình ngôi sao năm cánh."),
      s("小樽", "おたる", "Otaru", "lantern", "Dòng kênh cổ với hàng đèn khí và nghề thủy tinh."),
      s("札幌", "さっぽろ", "Sapporo", "snow", "Lễ hội Tuyết được tổ chức vào tháng 2 hằng năm."),
      s("知床", "しれとこ", "Shiretoko", "bear", "Di sản thiên nhiên thế giới ở phía đông Hokkaido, nơi gấu nâu sinh sống."),
    ],
  },
];

export const lineOf = (slug: string) => LINES.find((l) => l.slug === slug)!;
export const isLevel = (s: string): s is LevelSlug => LINES.some((l) => l.slug === s);

/** Chia đều `total` bài cho `n` ga, ga đầu nhận phần dư. */
export function stageSizes(total: number, n: number): number[] {
  const base = Math.floor(total / n);
  return Array.from({ length: n }, (_, i) => base + (i < total % n ? 1 : 0));
}
