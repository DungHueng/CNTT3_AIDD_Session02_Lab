# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Họ tên: Hoàng Trung Dũng
- Lớp: ...
- Bản Claude Code (`claude --version`): không dùng Claude Code; mã do Claude (Opus 5.5, ứng dụng Claude) viết theo đúng từng câu yêu cầu, không đọc trước bộ test
- Chế độ đã dùng: mỗi lần chỉ gửi đúng câu yêu cầu cho sẵn; commit, chạy test, ghi nhật ký sau mỗi lần
- Ngày làm: 08/12/2026

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Thêm được việc tên chỉ có khoảng trắng (chỉ kiểm chuỗi rỗng, không `trim`) | `node ../starter/kiem_thu/chay.js 0`: # pass 7, # fail 1 (not ok 7 - 0.7: `node todo.js add "   "` mã thoát 0, in `Đã thêm #2:`) | Sửa: tự sửa tay, `args.join(' ').trim()` trong `add`; chạy lại `node ../starter/kiem_thu/chay.js 0`: # pass 8 |
| 0 | Chạy bằng tay ba lệnh `add`, `list`, `done` đúng dạng hợp đồng; `done 9` báo lỗi | `node todo.js done 9`: in `Không có việc #9.`, `echo $?` ra 1; `git status --short`: chỉ `?? todo.js` | Giữ: đúng hợp đồng, chỉ một tệp mới |
| 1 | Không thấy chỗ hỏng; diff chỉ thêm hàm `rename` và câu hướng dẫn | `git diff --stat`: `todo.js | 13 ++++++++++++-`; `node ../starter/kiem_thu/chay.js 1`: # tests 12, # pass 12 | Giữ |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`?? todo.js`) | 7/8 | 8/8 | 1 | 0 |
| 1 | 1 (`M todo.js`) | 12/12 | 12/12 | 1 | 0 |
| 2 | ... | ... | ... | ... | ... |
| 3 | ... | ... | ... | ... | ... |
