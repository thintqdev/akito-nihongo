# Akito Nihongo: học tiếng Nhật N5, N4, N3, N2, N1

Ứng dụng Next.js cho người Việt, dùng dữ liệu trong `japanese-data/`. Mỗi cấp độ là một tuyến tàu, mỗi chặng khoảng 10 bài là một ga, mỗi bài là một tấm vé.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start
npm test                     # kiểm tra nội dung 507 bài, câu hỏi, lịch ôn
npm run lint
```

## Cấu trúc

- `lib/data.ts`: đọc `japanese-data/` lúc build, ghép bài học và câu hỏi (chỉ chạy ở server).
- `lib/stations.ts`: năm tuyến tàu và danh sách ga. Số ga quyết định cách chia chặng; `kanaStations` là số ga đầu tuyến dành cho bảng chữ cái.
- `lib/strokes.ts`, `components/write-pad.tsx`: tập viết chữ cái và kanji N5, N4, chấm từng nét.
- `japanese-data/n5`, `japanese-data/n4`: dữ liệu N5 và N4, sửa ở `source/` rồi chạy `npm run data:n5` hoặc `npm run data:n4` (`scripts/build-basic.ts`).
- `lib/progress.ts`: kiểu dữ liệu tiến độ, lọc dữ liệu hỏng, gộp hai máy.
- `lib/sync.ts`, `lib/sync-code.ts`, `lib/kv.ts`, `app/api/sync`: đồng bộ qua mã hoặc QR.
- `lib/store.ts`: tiến độ học trong `localStorage` (khóa `akito:v1`).
- `lib/unlock.ts`: điều kiện mở bài và mở ga (hằng số `PASS`, mặc định 75%).
- `lib/srs.ts`: lịch ôn ngắt quãng, chuỗi ngày, ngày thi JLPT dự kiến.
- `app/data/[level]/[file]`: JSON tĩnh cho tra cứu, ôn tập, luyện đề, chỉ tải khi cần.
- `components/mascot.tsx`: Neko-chan và Daruma (SVG). `components/stamp.tsx`: dấu ga.

## Đưa lên Vercel và bật đồng bộ

1. Tạo project trên Vercel từ thư mục này (không cần chỉnh lệnh build).
2. Trong project, mở **Storage**, tạo **Upstash for Redis** và nối vào project, điền **Custom Prefix** là `AKITO`. Kiểm tra trong **Settings → Environment Variables** có đủ `AKITO_KV_REST_API_URL` và `AKITO_KV_REST_API_TOKEN` (thiếu thì tự thêm). App không đọc `KV_*` không có tiền tố.
3. Deploy lại để app nhận biến môi trường mới.

Muốn chạy với kho thật ở máy: `vercel env pull .env.local`. Không có biến này thì `npm run dev` lưu tạm trong bộ nhớ, tắt server là mất.

Kho chỉ giữ tiến độ học và mã đã băm, tự xóa sau một năm không dùng.

## Lưu ý

- Mọi trang đều dựng tĩnh. Chỉ phần đồng bộ (`/api/sync`) cần kho Redis; chưa nối kho thì các phần khác vẫn chạy bình thường. Sửa `japanese-data/` rồi build lại là nội dung được cập nhật.
- Phát âm dùng giọng đọc tiếng Nhật của trình duyệt hoặc hệ điều hành.
- Phần ghi công EDRDG, KanjiVG và JLPT Resources ở trang `/licenses` (liên kết "Giấy phép" cuối trang) là bắt buộc theo giấy phép của dữ liệu.
