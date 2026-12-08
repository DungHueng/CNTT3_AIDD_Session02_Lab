#!/usr/bin/env node
// App Todo dòng lệnh theo HOP_DONG.md. Chỉ dùng mô-đun có sẵn của Node.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');
const USAGE = 'Cách dùng: node todo.js add "<tên việc>" | list | done <số> | rename <số> "<tên mới>"';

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
  return `#${t.id} [${t.done ? 'x' : ' '}] ${t.title}`;
}

const commands = {
  add(args) {
    const title = args.join(' ').trim();
    if (!title) fail('Tên việc không được rỗng.');
    const data = load();
    const todo = { id: data.nextId, title, done: false };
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
};

const [cmd, ...args] = process.argv.slice(2);
if (!commands[cmd]) fail(USAGE);
commands[cmd](args);
