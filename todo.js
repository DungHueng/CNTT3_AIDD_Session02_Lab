#!/usr/bin/env node
// App Todo dòng lệnh theo HOP_DONG.md. Chỉ dùng mô-đun có sẵn của Node.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');
const USAGE = 'Cách dùng: node todo.js add "<tên việc>" [--due YYYY-MM-DD] | list | done <số> | rename <số> "<tên mới>" | delete <số>';

function load() {
  if (!fs.existsSync(DATA_FILE)) return { nextId: 1, todos: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseId(text) {
  if (!/^\d+$/.test(text || '')) fail(`Số của việc không hợp lệ: ${text === undefined ? '(thiếu)' : text}`);
  return Number(text);
}

function formatTodo(t) {
  const due = t.due ? ` (hạn ${t.due})` : '';
  return `#${t.id} [${t.done ? 'x' : ' '}] ${t.title}${due}`;
}

function parseDue(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text || '')) fail(`Hạn không hợp lệ: ${text === undefined ? '(thiếu)' : text}. Dùng dạng YYYY-MM-DD.`);
  // Dựng lại ngày theo UTC rồi so với chuỗi gốc: bắt ngày không có thật (2026-02-30) và không phụ thuộc múi giờ máy.
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    fail(`Hạn không hợp lệ: ${text} không phải ngày có thật.`);
  }
  return text;
}

const commands = {
  add(args) {
    let due = null;
    const i = args.indexOf('--due');
    if (i !== -1) {
      due = parseDue(args[i + 1]);
      args = [...args.slice(0, i), ...args.slice(i + 2)];
    }
    const title = args.join(' ').trim();
    if (!title) fail('Tên việc không được rỗng.');
    const data = load();
    const todo = { id: data.nextId, title, done: false };
    if (due) todo.due = due;
    data.todos.push(todo);
    data.nextId += 1;
    save(data);
    console.log(`Đã thêm #${todo.id}: ${todo.title}`);
  },
  list() {
    const data = load();
    if (data.todos.length === 0) return console.log('Chưa có việc nào.');
    for (const t of [...data.todos].sort((a, b) => a.id - b.id)) console.log(formatTodo(t));
  },
  done(args) {
    const id = parseId(args[0]);
    const data = load();
    const todo = data.todos.find(t => t.id === id);
    if (!todo) fail(`Không có việc #${id}.`);
    todo.done = true;
    save(data);
    console.log(`Đã xong #${todo.id}: ${todo.title}`);
  },
  rename(args) {
    const id = parseId(args[0]);
    const title = args.slice(1).join(' ').trim();
    if (!title) fail('Tên việc không được rỗng.');
    const data = load();
    const todo = data.todos.find(t => t.id === id);
    if (!todo) fail(`Không có việc #${id}.`);
    todo.title = title;
    save(data);
    console.log(`Đã đổi tên #${todo.id}: ${todo.title}`);
  },
  delete(args) {
    const id = parseId(args[0]);
    const data = load();
    const index = data.todos.findIndex(t => t.id === id);
    if (index === -1) fail(`Không có việc #${id}.`);
    const [todo] = data.todos.splice(index, 1);
    save(data); // nextId giữ nguyên: số đã xóa không được dùng lại
    console.log(`Đã xóa #${todo.id}: ${todo.title}`);
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!commands[cmd]) fail(USAGE);
commands[cmd](args);
