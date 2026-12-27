# Bộ dữ liệu tiếng Nhật N3 - N1 (Việt - Nhật)

| File | Nội dung |
|---|---|
| meta.json | Phiên bản, số lượng theo cấp |
| topics.json / vocabulary.json | Từ vựng có nghĩa tiếng Việt, cách đọc, furigana, loại từ, tự/tha động từ, âm Hán Việt |
| vocabulary_extended.json | Từ trong danh sách JLPT chưa có nghĩa tiếng Việt (`meaningVi: null`, có `meaningEn`) |
| kanji.json | Kanji N3-N1: Hán Việt, nghĩa, âm On/Kun, số nét, từ liên quan |
| conjugations.json | Chia động từ, tính từ (nối bằng wordId) |
| grammar.json | Ngữ pháp, mỗi mẫu 2 ví dụ |
| sentences.json | Toàn bộ câu ví dụ, có furigana |
| phrases.json / dialogues.json / keigo.json | Mẫu câu, hội thoại, kính ngữ |
| verb_pairs.json | Cặp tự động từ - tha động từ |
| idioms_proverbs.json | Yojijukugo, tục ngữ, quán dụng ngữ |
| quizzes/n3.json, n2.json, n1.json | Câu hỏi trắc nghiệm |
| lessons.json | Lộ trình, chỉ chứa ID |
| types.ts | Kiểu TypeScript |

## Lưu ý
- JLPT không công bố danh sách từ, kanji, ngữ pháp chính thức. Mọi phân cấp đều là tham khảo.
- `levelSource`: `list` = theo danh sách cộng đồng; `estimated` = ước lượng; `review` = từ N4/N5 đưa vào N3 để ôn.
- `furigana` là mảng đoạn chữ; ghép `text` ra câu gốc, ghép `furigana ?? text` ra cách đọc.
- `hanViet` là âm Hán Việt của chữ Hán, không phải nghĩa (勉強 = miễn cưỡng, nghĩa là học).
- `conjugations` sinh theo quy tắc cho mọi động từ, gồm cả dạng hiếm dùng (ví dụ thể khả năng, mệnh lệnh của tự động từ chỉ trạng thái).

## Nguồn và ghi công (bắt buộc giữ lại khi phân phối)
- Cách đọc, loại từ, âm On/Kun, nghĩa tiếng Anh của kanji và một phần âm Hán Việt lấy từ JMdict và KANJIDIC2, tài sản của Electronic Dictionary Research and Development Group (EDRDG), dùng theo giấy phép CC BY-SA 4.0: https://www.edrdg.org/edrdg/licence.html
- Phân cấp JLPT: Jonathan Waller's JLPT Resources (http://www.tanos.co.uk/jlpt/), qua các repo davidluzgouveia/kanji-data và jamsinclair/open-anki-jlpt-decks (MIT).
