# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: đề yêu cầu AI-0 (tự làm, không hỏi AI). Ghi chú trung thực: phần phản biện này được làm cùng Claude (Opus 5.5) theo yêu cầu của người nộp.

- Họ tên: Hoàng Trung Dũng
- Lớp: CNTT3
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show HEAD -- todo.js`: chỉ đổi chữ trong chuỗi; `node todo.js abc` in câu hướng dẫn có `delete` và `clear` |
| `todo.js` dòng 11-12 (gắn `delete`, `clear` vào bảng `commands`) | Giữ | Đúng hai lệnh được yêu cầu, gọi qua `tasks` như các lệnh cũ, đi qua cùng khối bắt `UserError` nên lỗi in một dòng, mã thoát 1 | `git show HEAD -- todo.js`: chỉ thêm 2 dòng vào `commands`; sau khi sửa `node todo.js delete 1` (không còn #1) in `Không có việc #1.`, `echo $?` ra 1 |
| `src/store.js` dòng 4-5 (`const DATA_FILE = 'todos.json'`) | Sửa | Ngoài phạm vi yêu cầu (delete/clear không cần đổi nơi lưu) và sai hợp đồng: đường tương đối tính theo thư mục đang đứng, không theo thư mục của `todo.js`, nên chạy từ thư mục khác là đọc/ghi sai tệp. Đưa về bản đã duyệt `path.join(__dirname, '..', 'todos.json')` | `node ../chay_test.js`: not ok 8 - 0.8 chạy từ thư mục khác (list trong thư mục app không thấy việc vừa thêm từ thư mục cha); sửa bằng `git restore --source=HEAD~1 src/store.js`; sau sửa `cd /tmp && node .../todo-ai/todo.js add X` ghi vào `todo-ai/todos.json`, `ls /tmp/todos.json` báo không có |
| `src/tasks.js` dòng 55-61 (`removeTask`) | Sửa | Không kiểm số (dòng 57 dùng `Number(idText)` thay cho `parseId`) và không kiểm việc có tồn tại: `findIndex` trả -1 thì `splice(-1, 1)` ở dòng 58 xóa mất việc cuối cùng rồi báo thành công. Sửa: `parseId` + `findTask` như `markDone`, `renameTask` | `node todo.js delete 9` khi có #1, #2: in `Đã xóa #2: B`, mã thoát 0, mất #2; `node ../chay_test.js`: not ok 21, 22, 23 (delete số không có, thiếu số, xóa hai lần đều xóa nhầm #3) |
| `src/tasks.js` dòng 67 (`fs.writeJsonSync(...)`) | Sửa | `writeJsonSync` là hàm của gói `fs-extra`, không có trong `node:fs`, nên `clear` luôn văng `TypeError`. Không cài gói (trái hợp đồng); thay bằng `store.save({ ...data, tasks: remaining })`, giữ `nextId` nên số đã xóa không bị dùng lại | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node ../chay_test.js`: not ok 26, 27, 28 với `TypeError: fs.writeJsonSync is not a function`; sau sửa `node todo.js clear` in `Đã xóa 1 việc đã xong`, `list` còn `#2 [ ] Y` |
| `src/tasks.js` dòng 1 (`const fs = require('node:fs')`) | Loại bỏ | Chỉ thêm vào để gọi `writeJsonSync`; sau khi `clear` ghi qua `store.save` thì không còn dùng, việc đọc/ghi tệp để riêng ở `store.js` như bản đã duyệt | `git show HEAD -- src/tasks.js`: dòng `+const fs` chỉ được dùng ở dòng 67; sau khi bỏ, `node ../chay_test.js`: # pass 28 |
| `src/tasks.js` dòng 63-66, 68 (`clearDone`: lọc `!t.done`, đếm số đã xóa, câu báo) | Giữ | Logic lọc đúng yêu cầu "xóa mọi việc đã xong", việc chưa xong giữ nguyên số và tên | `node todo.js done 1` rồi `node todo.js clear`: `Đã xóa 1 việc đã xong`, `node todo.js list`: `#2 [ ] Y`; `node ../chay_test.js`: ok 26, 27, 28 |
