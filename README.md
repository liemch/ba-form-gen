# Feature Spec Tool v2.0

Form đặc tả tính năng cho BA — sinh file `.md` đủ context để Claude Code generate code ngay, kèm `CLAUDE.md` cho repo.

## Deploy lên Vercel

### Cách 1 — Vercel CLI
```bash
npm i -g vercel
cd ba-form
vercel
```

### Cách 2 — GitHub + Vercel Dashboard
1. Push folder này lên GitHub repo mới
2. vercel.com → New Project → Import repo → Deploy

## Hai loại output

### 1. File đặc tả tính năng `.md`
Tên file tự động: `FTICM-123_Ten-tinh-nang.md`

Bao gồm section **Technical Context** với naming convention, auth format, response format — Claude Code đọc vào là generate code đúng convention ngay.

```bash
# Dùng với Claude Code
claude "sinh Controller + Service + DTO theo spec" --file specs/FTICM-123.md
```

### 2. `CLAUDE.md` cho repo
Tech Lead tạo 1 lần, đặt vào root repo. Claude Code tự đọc khi khởi động — không cần nhắc lại convention mỗi lần.

```bash
# Claude Code tự đọc CLAUDE.md
claude "review code theo convention dự án"
```

## Phân quyền điền form

| Ai | Điền gì |
|---|---|
| BA | Tab "Dành cho BA" — tên dự án, prefix, roles |
| Tech Lead | Tab "Dành cho Tech Lead" — stack, naming, auth, error codes |
| BA | Bước 1–7 — toàn bộ nghiệp vụ |

## Cấu trúc file
```
ba-form/
├── index.html    Giao diện form 8 bước + 2 tab
├── style.css     Styling
├── app.js        Logic + sinh .md + sinh CLAUDE.md
├── vercel.json   Routing config
└── README.md
```
