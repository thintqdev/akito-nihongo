import type { Metadata } from "next";

export const metadata: Metadata = { title: "Giấy phép" };
/** Ghi công nguồn dữ liệu: bắt buộc theo giấy phép CC BY-SA của EDRDG. */
export default function Page() {
  return (
    <div data-line="n3" className="pt-6">
      <section className="notice washi">
        <h1 className="text-xl"><span lang="ja" aria-hidden="true" className="mr-2 text-line">ライセンス</span>Giấy phép</h1>
        <p>Cách đọc, loại từ, âm On/Kun, nghĩa tiếng Anh của kanji và một phần âm Hán Việt lấy từ JMdict và KANJIDIC2, tài sản của Electronic Dictionary Research and Development Group (EDRDG), dùng theo <a className="font-bold text-line underline" href="https://www.edrdg.org/edrdg/licence.html">giấy phép CC BY-SA 4.0</a>.</p>
        <p>Phân cấp JLPT tham khảo <a className="font-bold text-line underline" href="http://www.tanos.co.uk/jlpt/">Jonathan Waller’s JLPT Resources</a>, qua các repo davidluzgouveia/kanji-data và jamsinclair/open-anki-jlpt-decks (MIT). JLPT không công bố danh sách chính thức nên cấp độ chỉ mang tính tham khảo.</p>
        <p>Đường nét để tập viết chữ cái và kanji N5, N4 lấy từ <a className="font-bold text-line underline" href="https://kanjivg.tagaini.net">KanjiVG</a> (© Ulrich Apel), dùng theo <a className="font-bold text-line underline" href="https://creativecommons.org/licenses/by-sa/3.0/">giấy phép CC BY-SA 3.0</a>.</p>
      </section>
    </div>
  );
}
