# Dữ liệu N4

Tệp `*.json` do máy dựng từ `source/`: sửa ở `source/` rồi chạy `npm run data:n4`, đừng sửa JSON bằng tay. Riêng `strokes.json` trích thẳng từ KanjiVG, script không dựng lại.

| Tệp | Nội dung |
|---|---|
| `vocabulary.json`, `topics.json` | 633 từ không trùng N5, 32 chủ đề, mỗi từ một câu ví dụ |
| `sentences.json` | Mọi câu, đủ furigana |
| `conjugations.json` | Các thể của động từ và tính từ; bỏ thể không dùng của động từ trạng thái và kính ngữ |
| `kanji.json` | 166 kanji; `wordIds` gồm từ N4 trước, rồi tới từ N5 (`n5v…`) |
| `strokes.json` | Đường nét theo thứ tự viết, khung 109×109 |
| `grammar.json` | 93 mẫu, mỗi mẫu hai câu |
| `counters.json` | 6 bảng đếm: 軒, 足, 着, 台, 番目, 週間 |
| `phrases.json`, `dialogues.json` | 6 nhóm mẫu câu, 6 hội thoại |
| `quizzes.json` | Câu hỏi trắc nghiệm |
| `lessons.json` | 58 bài, xen kẽ danh từ, động từ, tính từ; thứ tự chủ đề ở `ORDER` trong `scripts/build-basic.ts` |

Kiểu dữ liệu ở `types.ts`, kiểm tra ở `tests/n4.test.ts`. Cú pháp `source/` giống [N5](../n5/README.md).

## Nguồn và độ tin cậy

- Nghĩa tiếng Việt, âm Hán Việt, câu ví dụ, ngữ pháp, hội thoại: do AI viết, **chưa có người soát**. Furigana đã đối chiếu với bộ phân tích UniDic.
- JLPT không công bố danh sách từ, kanji hay ngữ pháp. `levelSource: "list"` là từ có trong `source/jlpt-list.txt`, lấy từ jamsinclair/open-anki-jlpt-decks (MIT); `"estimated"` là từ thêm vào. Bỏ các từ lỗi thời như ワープロ, 電報; 看護婦 đổi thành 看護師. Danh sách mẫu ngữ pháp do AI chọn.
- `source/kanji-meta.json`: davidluzgouveia/kanji-data, gốc KANJIDIC2 của EDRDG (CC BY-SA 4.0).
- `strokes.json`: [KanjiVG](https://kanjivg.tagaini.net), © Ulrich Apel, CC BY-SA 3.0. Ghi công ở trang `/licenses`, phải giữ lại.
