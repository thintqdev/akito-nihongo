# Dữ liệu N5

Tệp `*.json` do máy dựng từ `source/`: sửa ở `source/` rồi chạy `npm run data:n5`, đừng sửa JSON bằng tay. Riêng `strokes.json` trích thẳng từ KanjiVG, script không dựng lại.

| Tệp | Nội dung |
|---|---|
| `kana.json` | 104 âm × 2 bảng (cơ bản, âm đục, nửa đục, âm ghép), mẹo nhớ, từ ví dụ, chữ dễ nhầm, quy tắc っ, ー, trợ từ, âm nước ngoài |
| `strokes.json` | Đường nét theo thứ tự viết của kana và kanji N5, khung 109×109 |
| `vocabulary.json`, `topics.json` | 699 từ, 30 chủ đề, mỗi từ một câu ví dụ |
| `sentences.json` | Mọi câu, đủ furigana |
| `conjugations.json` | Các thể của động từ và tính từ |
| `kanji.json` | 80 kanji |
| `grammar.json` | 65 mẫu, mỗi mẫu hai câu |
| `counters.json` | 15 bảng đếm; `irregular` là cách đọc đặc biệt |
| `phrases.json`, `dialogues.json` | Mẫu câu và hội thoại |
| `quizzes.json` | Câu hỏi trắc nghiệm |
| `lessons.json` | 87 bài: 24 bài bảng chữ cái trước, rồi từ vựng, bảng đếm và hội thoại |

Kiểu dữ liệu ở `types.ts`, kiểm tra ở `tests/n5.test.ts`.

## Cú pháp `source/`

- Furigana: `漢字[かんじ]` ngay sau chữ Hán. Dấu cách chỉ để tách chữ, sẽ bị bỏ.
- `words-*.txt`: `từ|loại|nghĩa|Hán Việt|ví dụ|dịch`. Loại: `n`, `n+` (danh động từ), `pr`, `ai`, `an`, `av`, `cj`, `ex`, `ad`; động từ là `v1`, `v5`, `vs`, `vk` kèm `t`, `i`, `b` (tha, tự, cả hai).
- `counters.txt`: dấu `*` đánh dấu cách đọc đặc biệt.
- `near.txt`: các từ hoặc mẫu nghĩa quá gần nhau, không được đứng chung một câu hỏi.

## Nguồn và độ tin cậy

- Nghĩa tiếng Việt, âm Hán Việt, câu ví dụ, mẹo nhớ, hội thoại: do AI viết, **chưa có người soát**. Furigana đã đối chiếu với bộ phân tích UniDic.
- JLPT không công bố danh sách từ. `levelSource: "list"` là từ có trong `source/jlpt-list.txt`, lấy từ jamsinclair/open-anki-jlpt-decks (MIT); `"estimated"` là từ thêm vào.
- `source/kanji-meta.json`: davidluzgouveia/kanji-data, gốc KANJIDIC2 của EDRDG (CC BY-SA 4.0).
- `strokes.json`: [KanjiVG](https://kanjivg.tagaini.net), © Ulrich Apel, CC BY-SA 3.0. Ghi công ở trang `/licenses`, phải giữ lại.
