# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Họ tên: Hoàng Trung Dũng
- Lớp: CNTT3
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
| 2 | Ngày không có thật `2026-02-30` vẫn được nhận và bị đổi lặng lẽ thành `2026-03-02` (`new Date()` tự cộng dồn ngày) | `node todo.js add Gửi-lịch --due 2026-02-30`: mã thoát 0, `list` in `(hạn 2026-03-02)`; `node ../starter/kiem_thu/chay.js 2`: # pass 18, # fail 1 (not ok 16 - 2.4 ngày không có thật) | Sửa: tự sửa tay, dựng lại ngày bằng `Date.UTC` rồi so năm, tháng, ngày với chuỗi gốc; chạy lại `node ../starter/kiem_thu/chay.js 2`: # pass 19 |
| 2 | Hạn in giống nhau ở ba múi giờ, ngày nhuận 2028-02-29 được nhận, `10/12/2026` và `2026-13-01` bị từ chối | `TZ=America/Los_Angeles node todo.js list`: `#1 [ ] B (hạn 2026-12-10)` (giống UTC, Asia/Ho_Chi_Minh); `node todo.js add Y --due 10/12/2026`: mã thoát 1 | Giữ: lưu nguyên chuỗi ngày, không đổi qua giờ địa phương |
| 3 | Không thấy chỗ hỏng: xóa việc giữa giữ số các việc còn lại, số đã xóa không bị dùng lại, gõ nhầm (xóa lại, thiếu số, `abc`, `-1`, `1.5`) đều bị từ chối | `node todo.js delete 2` lần hai: `Không có việc #2.` mã thoát 1; `node todo.js add D` sau khi xóa #2: `Đã thêm #4: D`; `node ../starter/kiem_thu/chay.js 3`: # tests 25, # pass 25 | Giữ |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 (`?? todo.js`) | 7/8 | 8/8 | 1 | 0 |
| 1 | 1 (`M todo.js`) | 12/12 | 12/12 | 1 | 0 |
| 2 | 1 (`M todo.js`) | 18/19 | 19/19 | 1 | 0 |
| 3 | 1 (`M todo.js`) | 25/25 | 25/25 | 1 | 0 |
