# Phần bổ sung N2

Từ `../vocabulary_extended.json` (cấp N2, 986 mục). Dữ liệu gốc không bị sửa, app tự nối thêm khi build.

| File | Nội dung |
|---|---|
| vocabulary.json | 883 từ mới. Nghĩa tiếng Việt, loại từ và chủ đề do AI (Claude) thêm, **chưa có người soát** |
| topics.json, lessons.json | 14 chủ đề, 44 bài (`m001` đến `m044`) |
| quizzes.json | Câu hỏi trắc nghiệm sinh từ các từ trên |
| variants.json | 103 mục trùng với từ đã dạy, chỉ khác cách viết; `sameAs` là ID của từ đó |
| examples.json | 1.844 câu ví dụ có furigana, cho mọi từ N2 chưa có câu trong dữ liệu gốc. Do AI (Claude) viết, **chưa có người soát** |
| corrections.json | Đính chính dữ liệu gốc, ghép theo ID khi đọc. Hiện có 不定: ふじょう → ふてい, và 真逆: まさか → まぎゃく |

Sửa câu ví dụ: sửa cả `japanese`, `reading` và `furigana` trong examples.json, `npm test` sẽ báo nếu chúng lệch nhau.
Sửa nghĩa: sửa `meaningVi` trong vocabulary.json, và cả câu hỏi có cùng `refId` trong quizzes.json, rồi build lại.
Cách đọc và nghĩa tiếng Anh gốc theo giấy phép ghi trong `../README.md`.
