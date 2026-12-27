import type { Metadata } from "next";
import { SettingsForm } from "@/components/settings-form";

export const metadata: Metadata = { title: "Cài đặt" };
export default function Page() {
  return (
    <SettingsForm>
      <section className="notice washi">
        <h2 className="text-xl"><span lang="ja" aria-hidden="true" className="mr-2 text-line">お知らせ</span>Nguồn dữ liệu</h2>
        <p>Cách đọc, loại từ, âm On/Kun, nghĩa tiếng Anh của kanji và một phần âm Hán Việt lấy từ JMdict và KANJIDIC2, tài sản của Electronic Dictionary Research and Development Group (EDRDG), dùng theo <a className="font-bold text-line underline" href="https://www.edrdg.org/edrdg/licence.html">giấy phép CC BY-SA 4.0</a>.</p>
        <p>Phân cấp JLPT tham khảo <a className="font-bold text-line underline" href="http://www.tanos.co.uk/jlpt/">Jonathan Waller’s JLPT Resources</a>, qua các repo davidluzgouveia/kanji-data và jamsinclair/open-anki-jlpt-decks (MIT). JLPT không công bố danh sách chính thức nên cấp độ chỉ mang tính tham khảo.</p>
      </section>
    </SettingsForm>
  );
}
