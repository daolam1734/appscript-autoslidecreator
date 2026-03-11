# HƯỚNG DẪN CHẠY HỆ THỐNG: AUTO-SLIDE CREATOR

## Chuyển đổi tài liệu thành Google Slides tùy chỉnh bằng LLM

---

## Mục lục

1. [Tổng quan hệ thống](#1-tổng-quan-hệ-thống)
2. [Yêu cầu hệ thống](#2-yêu-cầu-hệ-thống)
3. [Kiến trúc & luồng hoạt động](#3-kiến-trúc--luồng-hoạt-động)
4. [Cài đặt môi trường phát triển](#4-cài-đặt-môi-trường-phát-triển)
5. [Cấu hình dự án](#5-cấu-hình-dự-án)
6. [Triển khai lên Google Apps Script](#6-triển-khai-lên-google-apps-script)
7. [Cấu hình API key cho LLM](#7-cấu-hình-api-key-cho-llm)
8. [Hướng dẫn sử dụng](#8-hướng-dẫn-sử-dụng)
9. [Chạy kiểm thử (Test)](#9-chạy-kiểm-thử-test)
10. [Cấu trúc mã nguồn chi tiết](#10-cấu-trúc-mã-nguồn-chi-tiết)
11. [Xử lý lỗi thường gặp](#11-xử-lý-lỗi-thường-gặp)
12. [Kế hoạch dự án 5 tuần](#12-kế-hoạch-dự-án-5-tuần)
13. [Phụ lục](#13-phụ-lục)

---

## 1. Tổng quan hệ thống

**Auto-Slide Creator** là một Add-on/Script chạy trên Google Apps Script, cho phép người dùng:

- Nhập hoặc chọn một đoạn văn bản/tài liệu
- Gửi văn bản đến LLM (Google Gemini hoặc OpenAI GPT) để phân tích
- LLM trả về cấu trúc slide dưới dạng JSON
- Hệ thống tự động tạo Google Slides với nội dung tương ứng
- Người dùng tùy chỉnh: số lượng slide, LLM provider, v.v.

### Công nghệ sử dụng

| Thành phần       | Công nghệ                                |
| ---------------- | ---------------------------------------- |
| Backend          | Google Apps Script (JavaScript)          |
| Frontend (UI)    | HTML / CSS / JS (chạy trong GAS Sidebar) |
| LLM API          | Google Gemini API / OpenAI API           |
| Tạo Slides       | Google Slides API (`SlidesApp`)          |
| CLI Deploy       | `clasp` (Command Line Apps Script)       |
| Quản lý bí mật   | `PropertiesService` (GAS)               |

---

## 2. Yêu cầu hệ thống

### 2.1 Tài khoản & quyền truy cập

- **Tài khoản Google** (Gmail / Google Workspace)
- **Quyền truy cập** Google Drive, Google Slides, Google Docs
- **API key** của LLM provider (Gemini hoặc OpenAI)

### 2.2 Phần mềm cần cài đặt (trên máy phát triển)

| Phần mềm    | Phiên bản khuyến nghị | Mục đích                          |
| ------------ | --------------------- | --------------------------------- |
| **Node.js**  | >= 16.x               | Chạy `clasp` CLI                  |
| **npm**      | >= 8.x (đi kèm Node) | Cài đặt package                   |
| **clasp**    | >= 2.4.x              | CLI để push/pull code lên GAS     |
| **Git**      | >= 2.x                | Quản lý phiên bản mã nguồn       |
| **Trình duyệt** | Chrome/Edge mới nhất | Truy cập Google Apps Script Editor |

### 2.3 Lấy API Key

#### Google Gemini API

1. Truy cập: https://aistudio.google.com/app/apikey
2. Nhấn **"Create API Key"**
3. Chọn project hoặc tạo mới
4. Copy API key và lưu lại an toàn

#### OpenAI API

1. Truy cập: https://platform.openai.com/api-keys
2. Nhấn **"Create new secret key"**
3. Copy API key và lưu lại an toàn
4. Đảm bảo tài khoản có credit (OpenAI tính phí theo usage)

---

## 3. Kiến trúc & luồng hoạt động

### 3.1 Sơ đồ kiến trúc

```
┌─────────────────────────────────────────────────────────────┐
│                    Google Docs / Slides                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Menu: Auto-Slide Creator → Mở Sidebar               │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │          Sidebar UI (HTML/CSS/JS)                      │  │
│  │  - Ô nhập văn bản                                     │  │
│  │  - Chọn số slide, LLM provider                        │  │
│  │  - Nút "Tạo Slides"                                   │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │ google.script.run                  │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │       Google Apps Script Backend                       │  │
│  │                                                        │  │
│  │  main.gs          → Entry point, menu                  │  │
│  │  ui-service.gs    → Xử lý form data                   │  │
│  │  llm-service.gs   → Gọi LLM API (UrlFetchApp)        │  │
│  │  slides-service.gs→ Tạo Google Slides (SlidesApp)     │  │
│  │  utils.gs         → Parse JSON, logging                │  │
│  │  constants.gs     → Cấu hình, hằng số                 │  │
│  └───────────┬──────────────────────┬────────────────────┘  │
│              │                      │                        │
└──────────────┼──────────────────────┼────────────────────────┘
               │                      │
    ┌──────────▼──────────┐  ┌───────▼────────────┐
    │   LLM API           │  │  Google Slides API  │
    │  (Gemini / OpenAI)  │  │  (SlidesApp.create) │
    │                     │  │                     │
    │  Input: Prompt+Text │  │  Output: .gslides   │
    │  Output: JSON       │  │  URL trả về user    │
    └─────────────────────┘  └─────────────────────┘
```

### 3.2 Luồng xử lý chi tiết

```
Bước 1: Người dùng mở Sidebar
         → main.gs :: onOpen() tạo menu
         → main.gs :: showSidebar() hiển thị sidebar.html

Bước 2: Người dùng nhập văn bản + chọn tùy chỉnh + nhấn "Tạo Slides"
         → sidebar.js :: generate() gửi formData
         → google.script.run.handleGenerateRequest(formData)

Bước 3: Backend xử lý
         → ui-service.gs :: handleGenerateRequest() validate input
         → main.gs :: generateSlides(inputText, options)

Bước 4: Gọi LLM
         → llm-service.gs :: callLLM() → callGemini() hoặc callOpenAI()
         → buildPrompt() tạo prompt từ template
         → UrlFetchApp.fetch() gọi API
         → LLM trả về JSON cấu trúc slide

Bước 5: Parse & Validate JSON
         → utils.gs :: extractJsonFromText() loại bỏ markdown wrapper
         → utils.gs :: parseSlideJson() validate cấu trúc

Bước 6: Tạo Google Slides
         → slides-service.gs :: createSlidesFromJson()
         → createTitleSlide() cho slide đầu tiên
         → createContentSlide() cho các slide còn lại
         → Trả về URL của presentation mới

Bước 7: Hiển thị kết quả
         → sidebar.js :: onSuccess() hiển thị link Google Slides
```

---

## 4. Cài đặt môi trường phát triển

### Bước 4.1: Cài đặt Node.js

Tải và cài đặt Node.js từ https://nodejs.org/ (chọn phiên bản LTS).

Kiểm tra cài đặt:
```bash
node -v
npm -v
```

### Bước 4.2: Cài đặt clasp

```bash
npm install -g @google/clasp
```

Kiểm tra:
```bash
clasp --version
```

### Bước 4.3: Đăng nhập clasp với tài khoản Google

```bash
clasp login
```

Trình duyệt sẽ mở ra để xác thực. Chấp nhận quyền truy cập.

> **Lưu ý:** Nếu gặp lỗi "Apps Script API has not been used", cần bật API tại:
> https://script.google.com/home/usersettings → Bật **Google Apps Script API**

### Bước 4.4: Clone repository

```bash
git clone <repo-url>
cd auto-slide-creator
```

---

## 5. Cấu hình dự án

### 5.1 Cấu trúc thư mục

```
auto-slide-creator/
├── config/
│   ├── api-keys.json.example    ← Mẫu cấu hình API key
│   └── clasp.json               ← Cấu hình clasp (script ID)
├── docs/                        ← Tài liệu dự án
│   ├── technical-report.md
│   ├── user-manual.md
│   └── samples/
│       └── input-document.txt   ← Văn bản mẫu đầu vào
├── html/                        ← Giao diện (Sidebar, Settings)
│   ├── sidebar.html
│   ├── settings-dialog.html
│   ├── css/styles.css
│   └── js/sidebar.js
├── prompts/                     ← Prompt templates cho LLM
│   ├── slide-generation.txt     ← Prompt chính tạo slide
│   ├── image-prompt.txt         ← Prompt tạo mô tả hình ảnh
│   └── examples/
│       ├── example-input.txt    ← Input mẫu
│       └── example-output.json  ← Output JSON mẫu
├── scripts/
│   └── deploy.sh                ← Script tự động deploy
├── src/                         ← Mã nguồn chính (.gs)
│   ├── constants.gs             ← Hằng số, cấu hình
│   ├── utils.gs                 ← Hàm tiện ích
│   ├── llm-service.gs           ← Gọi LLM API
│   ├── slides-service.gs        ← Tạo Google Slides
│   ├── ui-service.gs            ← Xử lý UI/form
│   ├── main.gs                  ← Entry point, menu
│   └── types/
│       └── slide-types.js       ← Định nghĩa kiểu dữ liệu (JSDoc)
└── tests/                       ← Kiểm thử
    ├── test-llm.gs              ← Test gọi LLM
    ├── test-slides.gs           ← Test tạo slides
    └── test-data/
        └── sample-slides.json   ← JSON mẫu cho test
```

### 5.2 Cấu hình clasp.json

File `config/clasp.json` chứa thông tin kết nối với Google Apps Script project:

```json
{
  "scriptId": "<YOUR_SCRIPT_ID>",
  "rootDir": "src",
  "fileExtension": "gs",
  "filePushOrder": [
    "constants.gs",
    "utils.gs",
    "llm-service.gs",
    "slides-service.gs",
    "ui-service.gs",
    "main.gs"
  ]
}
```

**Cách lấy Script ID:**

1. Truy cập https://script.google.com
2. Tạo project mới (hoặc mở project hiện có)
3. Vào **Project Settings** (biểu tượng bánh răng)
4. Copy **Script ID**
5. Dán vào `config/clasp.json`

### 5.3 Cấu hình API key (local)

```bash
# Copy file mẫu
cp config/api-keys.json.example config/api-keys.json
```

Chỉnh sửa `config/api-keys.json`:

```json
{
  "LLM_API_KEY": "YOUR_REAL_API_KEY_HERE",
  "LLM_PROVIDER": "gemini"
}
```

> **Bảo mật:** File `api-keys.json` phải nằm trong `.gitignore`. KHÔNG ĐƯỢC commit API key lên Git.

---

## 6. Triển khai lên Google Apps Script

### Cách 1: Sử dụng clasp CLI (khuyến nghị)

#### Bước 6.1: Tạo project GAS mới

```bash
cd auto-slide-creator

# Tạo project standalone mới
clasp create --title "Auto-Slide Creator" --type standalone

# Hoặc clone project đã có
clasp clone <SCRIPT_ID>
```

#### Bước 6.2: Cấu hình .clasp.json

Sau khi `clasp create`, file `.clasp.json` sẽ được tạo ở thư mục gốc. Copy `scriptId` sang `config/clasp.json` hoặc đảm bảo `.clasp.json` trỏ đúng `rootDir`:

```json
{
  "scriptId": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "rootDir": "src"
}
```

#### Bước 6.3: Push code lên GAS

```bash
clasp push
```

Hoặc sử dụng script deploy:

```bash
# Linux/Mac
chmod +x scripts/deploy.sh
./scripts/deploy.sh

# Windows (Git Bash)
bash scripts/deploy.sh
```

#### Bước 6.4: Mở project trên trình duyệt

```bash
clasp open
```

### Cách 2: Copy thủ công (không cần clasp)

1. Truy cập https://script.google.com → **New Project**
2. Copy nội dung từng file `.gs` trong thư mục `src/` vào editor:
   - Tạo file mới trong editor (File → New → Script)
   - Đặt tên file tương ứng (bỏ đuôi `.gs`)
   - Copy-paste code vào
3. Copy các file HTML:
   - File → New → HTML
   - Đặt tên: `sidebar`, `settings-dialog`
   - Copy nội dung từ `html/sidebar.html`, `html/settings-dialog.html`
4. Thứ tự tạo file:
   1. `constants` (constants.gs)
   2. `utils` (utils.gs)
   3. `llm-service` (llm-service.gs)
   4. `slides-service` (slides-service.gs)
   5. `ui-service` (ui-service.gs)
   6. `main` (main.gs)
   7. `sidebar` (sidebar.html)
   8. `settings-dialog` (settings-dialog.html)

### Cách 3: Gắn vào Google Slides/Docs (Bound Script)

1. Mở một file Google Slides (hoặc Google Docs)
2. Vào **Extensions** → **Apps Script**
3. Copy-paste toàn bộ code như Cách 2
4. Lưu lại → Quay về Google Slides → Reload trang
5. Menu **Auto-Slide Creator** sẽ xuất hiện trên thanh menu

---

## 7. Cấu hình API key cho LLM

API key được lưu an toàn trong `PropertiesService` (không hard-code trong source):

### Cách 1: Qua giao diện Settings Dialog

1. Mở Google Slides/Docs có cài script
2. Vào menu **Auto-Slide Creator** → **Cài đặt**
3. Nhập API key vào ô "API Key"
4. Chọn LLM Provider (Gemini hoặc OpenAI)
5. Nhấn **Lưu**

### Cách 2: Qua Apps Script Editor (dành cho developer)

1. Mở Apps Script Editor (clasp open hoặc trực tiếp)
2. Chạy hàm sau trong editor:

```javascript
function setupApiKey() {
  saveApiKey('YOUR_API_KEY_HERE');
  Logger.log('API key đã được lưu.');
}
```

3. Chọn hàm `setupApiKey` → Nhấn **Run**
4. Xóa API key khỏi code sau khi chạy

### Cách 3: Qua PropertiesService trực tiếp

1. Trong Apps Script Editor, vào **Project Settings**
2. Cuộn xuống **Script Properties**
3. Thêm property:
   - Key: `LLM_API_KEY`
   - Value: `<your-api-key>`

---

## 8. Hướng dẫn sử dụng

### 8.1 Mở Sidebar

1. Mở file Google Slides (hoặc Google Docs)
2. Trên thanh menu, nhấn **Auto-Slide Creator** → **Mở Sidebar**
3. Sidebar hiện ra ở cột bên phải

> **Lần đầu chạy:** Google sẽ yêu cầu cấp quyền (Authorization). Nhấn **Continue** → Chọn tài khoản → **Allow**.

### 8.2 Nhập văn bản

Có 2 cách:

- **Cách 1 — Dán trực tiếp:** Paste văn bản vào ô "Nhập văn bản" trong Sidebar
- **Cách 2 — Chọn từ Docs:** Bôi đen văn bản trong Google Docs → Nhấn nút **"📋 Lấy văn bản đang chọn"**

### 8.3 Tùy chỉnh

| Tùy chọn          | Mô tả                              | Mặc định     |
| ------------------ | ----------------------------------- | ------------ |
| Số slide tối đa   | Giới hạn số slide LLM tạo ra       | 10           |
| LLM Provider       | Chọn Gemini hoặc OpenAI            | Gemini       |

### 8.4 Tạo Slides

1. Nhấn nút **"🚀 Tạo Slides"**
2. Chờ xử lý (thường 10–30 giây)
3. Khi thành công: hiện link **"Mở Google Slides"** → nhấn để mở file Slides mới
4. Khi lỗi: hiện thông báo lỗi (xem [Mục 11](#11-xử-lý-lỗi-thường-gặp))

### 8.5 Ví dụ thực tế

**Input mẫu** (file `docs/samples/input-document.txt`):

```
Chương 1: Giới thiệu về Trí tuệ nhân tạo

Trí tuệ nhân tạo (AI) là một lĩnh vực của khoa học máy tính...

1.1 Lịch sử phát triển
AI được khởi đầu từ hội nghị Dartmouth năm 1956...

1.2 Các nhánh chính
- Machine Learning
- Deep Learning
- Natural Language Processing
- Computer Vision
```

**Output JSON** (LLM trả về, file `prompts/examples/example-output.json`):

```json
{
  "title": "Giới thiệu về Trí tuệ nhân tạo",
  "slides": [
    {
      "title": "Trí tuệ nhân tạo (AI)",
      "content": ["Lĩnh vực khoa học máy tính", "Tạo hệ thống thông minh như con người"],
      "notes": "Slide tiêu đề – giới thiệu tổng quan về AI",
      "image_prompt": "A futuristic artificial intelligence brain concept..."
    },
    {
      "title": "Lịch sử phát triển AI",
      "content": ["Hội nghị Dartmouth 1956", "Nhiều giai đoạn phát triển"],
      "notes": "...",
      "image_prompt": "..."
    }
  ]
}
```

**Kết quả:** Google Slides mới được tạo tự động với:
- Slide 1: Title Slide (layout TITLE)
- Slide 2+: Content Slides (layout TITLE_AND_BODY) với bullet points

---

## 9. Chạy kiểm thử (Test)

Các file test nằm trong thư mục `tests/`. Chạy trực tiếp trong Google Apps Script Editor.

### 9.1 Test kết nối LLM

Mở `test-llm.gs` trong Apps Script Editor:

| Hàm test             | Mục đích                              |
| -------------------- | ------------------------------------- |
| `testApiKey()`       | Kiểm tra API key đã cấu hình chưa    |
| `testBuildPrompt()`  | Xem prompt được tạo ra như thế nào    |
| `testCallLLM()`      | Gọi thật LLM API và xem kết quả JSON |

**Cách chạy:**
1. Mở Apps Script Editor
2. Chọn file `test-llm`
3. Chọn hàm cần test từ dropdown
4. Nhấn **Run** (▶)
5. Xem kết quả trong **Execution Log** (Ctrl+Enter)

### 9.2 Test tạo Slides

Mở `test-slides.gs`:

| Hàm test               | Mục đích                                     |
| ---------------------- | -------------------------------------------- |
| `testParseJson()`      | Test parse nhiều dạng JSON (hợp lệ, lỗi)    |
| `testCreateSlides()`   | Tạo slides thật từ JSON mẫu (sample-slides.json) |

### 9.3 Test toàn bộ luồng (End-to-End)

1. Đảm bảo đã cấu hình API key (chạy `testApiKey()` trước)
2. Chạy `testCallLLM()` → Kiểm tra JSON output
3. Chạy `testCreateSlides()` → Kiểm tra Google Slides được tạo
4. Mở Sidebar → Nhập văn bản → Nhấn "Tạo Slides" → Kiểm tra kết quả

---

## 10. Cấu trúc mã nguồn chi tiết

### 10.1 `constants.gs` — Cấu hình & hằng số

```
Nội dung chính:
├── LLM_PROVIDER          → Provider mặc định ('gemini' | 'openai')
├── GEMINI_API_URL         → Endpoint Gemini API
├── OPENAI_API_URL         → Endpoint OpenAI API
├── DEFAULT_MAX_SLIDES     → Số slide tối đa mặc định (10)
├── SLIDE_WIDTH / HEIGHT   → Kích thước slide (720 x 405 pt)
├── PROP_API_KEY           → Key lưu API key trong PropertiesService
├── getApiKey()            → Lấy API key từ PropertiesService
├── saveApiKey()           → Lưu API key
├── getUserSettings()      → Lấy cài đặt người dùng
└── saveUserSettings()     → Lưu cài đặt người dùng
```

### 10.2 `main.gs` — Entry Point

```
Nội dung chính:
├── onOpen()               → Tạo menu "Auto-Slide Creator" trong UI
├── onInstall()            → Gọi onOpen() khi cài add-on
├── showSidebar()          → Hiển thị sidebar.html
├── showSettingsDialog()   → Hiển thị settings-dialog.html
├── showAbout()            → Hiển thị dialog giới thiệu
└── generateSlides()       → Entry point chính:
    ├── callLLM()          → Gọi LLM
    ├── parseSlideJson()   → Parse JSON
    └── createSlidesFromJson() → Tạo Slides
```

### 10.3 `llm-service.gs` — Gọi LLM API

```
Nội dung chính:
├── callLLM()              → Dispatcher: chọn Gemini/OpenAI
├── callGemini()           → Gọi Gemini API bằng UrlFetchApp
├── callOpenAI()           → Gọi OpenAI API bằng UrlFetchApp
└── buildPrompt()          → Xây dựng prompt từ template + input text
```

**Cách hoạt động:**
- Nhận văn bản + options từ `generateSlides()`
- Xây prompt: yêu cầu LLM trả JSON với cấu trúc `{ title, slides: [{ title, content[], notes, image_prompt }] }`
- Gọi API qua `UrlFetchApp.fetch()` (HTTP POST)
- Trích xuất JSON từ response qua `extractJsonFromText()`

### 10.4 `slides-service.gs` — Tạo Google Slides

```
Nội dung chính:
├── createSlidesFromJson() → Tạo Presentation mới từ JSON
├── createTitleSlide()     → Tạo slide tiêu đề (PredefinedLayout.TITLE)
└── createContentSlide()   → Tạo slide nội dung (PredefinedLayout.TITLE_AND_BODY)
```

**Slide Layouts sử dụng:**
- `SlidesApp.PredefinedLayout.TITLE` — Slide đầu tiên (title + subtitle)
- `SlidesApp.PredefinedLayout.TITLE_AND_BODY` — Các slide nội dung (title + bullet points)

### 10.5 `ui-service.gs` — Xử lý giao diện

```
Nội dung chính:
├── handleGenerateRequest()→ Nhận formData từ Sidebar → gọi generateSlides()
├── handleSaveSettings()   → Lưu cài đặt từ Settings Dialog
├── getCurrentSettings()   → Trả cài đặt hiện tại cho Settings Dialog
└── getSelectedText()      → Lấy văn bản đang chọn trong Google Docs
```

### 10.6 `utils.gs` — Hàm tiện ích

```
Nội dung chính:
├── extractJsonFromText()  → Loại bỏ markdown code block, trích xuất JSON
├── parseSlideJson()       → Parse + validate cấu trúc JSON slide
├── logInfo() / logError() / logWarn() → Ghi log
└── truncateText()         → Rút gọn văn bản quá dài
```

### 10.7 Giao diện HTML

| File                      | Mô tả                                      |
| ------------------------- | ------------------------------------------- |
| `sidebar.html`            | Sidebar chính: nhập text, chọn options, tạo slides |
| `settings-dialog.html`    | Dialog cài đặt: API key, provider, max slides |
| `css/styles.css`          | CSS chung (Google Add-on style)             |
| `js/sidebar.js`           | JavaScript frontend cho sidebar (có XSS protection) |

### 10.8 Prompt Templates

| File                             | Mô tả                                   |
| -------------------------------- | ---------------------------------------- |
| `prompts/slide-generation.txt`   | Prompt chính: biến văn bản → JSON slides |
| `prompts/image-prompt.txt`       | Prompt tạo mô tả hình ảnh cho slide     |
| `prompts/examples/example-input.txt`  | Ví dụ input                        |
| `prompts/examples/example-output.json`| Ví dụ output JSON                  |

---

## 11. Xử lý lỗi thường gặp

### 11.1 Lỗi cài đặt & Deploy

| Lỗi                                         | Nguyên nhân                     | Cách khắc phục                                                       |
| -------------------------------------------- | ------------------------------- | -------------------------------------------------------------------- |
| `clasp: command not found`                   | Chưa cài clasp                  | `npm install -g @google/clasp`                                       |
| `Not logged in`                              | Chưa đăng nhập clasp            | `clasp login`                                                        |
| `Apps Script API has not been used`          | Chưa bật Apps Script API        | Bật tại https://script.google.com/home/usersettings                  |
| `clasp push` lỗi file not found             | Sai rootDir trong clasp.json    | Kiểm tra `"rootDir": "src"` trong `.clasp.json`                     |
| Menu không hiển thị                          | Chưa reload trang               | Reload Google Slides/Docs (F5), đợi `onOpen()` chạy                 |

### 11.2 Lỗi khi sử dụng

| Lỗi                                         | Nguyên nhân                     | Cách khắc phục                                                       |
| -------------------------------------------- | ------------------------------- | -------------------------------------------------------------------- |
| "Chưa cấu hình API key"                     | Chưa nhập API key               | Vào Cài đặt → Nhập API key → Lưu                                    |
| "API key không hợp lệ" / HTTP 401           | Key sai hoặc hết hạn            | Kiểm tra lại key tại provider                                       |
| HTTP 429 (Too Many Requests)                 | Vượt quota API                  | Đợi và thử lại, hoặc nâng cấp plan                                  |
| "Không thể parse JSON từ LLM"               | LLM trả format sai              | Thử lại (nhấn Tạo Slides lần nữa)                                   |
| Timeout (> 6 phút)                           | Văn bản quá dài                 | Rút gọn văn bản, giảm số slide tối đa                               |
| "Authorization required"                     | Chưa cấp quyền cho script       | Nhấn "Continue" → Chọn tài khoản → "Allow"                          |
| Slide bị quá nhiều chữ                       | LLM không giới hạn tốt          | Chỉnh prompt: thêm giới hạn số từ/bullet                            |

### 11.3 Debug

1. **Xem Execution Log:** Trong Apps Script Editor → **Executions** (menu trái)
2. **Xem Logger:** Sau khi chạy hàm → **View** → **Logs** (hoặc Ctrl+Enter)
3. **Bật DEBUG_MODE:** Trong `constants.gs`, đặt `DEBUG_MODE = true` để ghi log chi tiết

---

## 12. Kế hoạch dự án 5 tuần

### Tuần 1: Google Apps Script & Kết nối LLM

**Mục tiêu:** Kết nối thông suốt giữa Google Cloud và LLM API.

| Nhiệm vụ | Mô tả | File liên quan |
| --------- | ------ | -------------- |
| Làm quen GAS | Tạo project, hiểu cấu trúc | script.google.com |
| Tìm hiểu UrlFetchApp | Cách gọi HTTP API từ GAS | `llm-service.gs` |
| Gọi LLM API | Gửi text, nhận response | `llm-service.gs`, `constants.gs` |
| Test kết nối | Chạy `testCallLLM()` | `tests/test-llm.gs` |

**Kết quả bàn giao:** Script gọi LLM thành công, nhận được response text.

---

### Tuần 2: Cấu trúc hóa nội dung Slide (Prompt Engineering)

**Mục tiêu:** LLM trả về JSON chuẩn mô tả cấu trúc slide.

| Nhiệm vụ | Mô tả | File liên quan |
| --------- | ------ | -------------- |
| Thiết kế JSON schema | Định nghĩa cấu trúc `{ title, slides[] }` | `types/slide-types.js` |
| Viết Prompt | Prompt yêu cầu LLM trả JSON | `prompts/slide-generation.txt` |
| Xử lý tài liệu dài | Rút gọn text, chọn lọc ý chính | `utils.gs :: truncateText()` |
| Parse JSON | Trích xuất và validate JSON | `utils.gs :: extractJsonFromText()`, `parseSlideJson()` |
| Test prompt | Thử nhiều loại input, kiểm tra output | `prompts/examples/` |

**Kết quả bàn giao:** Prompt hoàn chỉnh, LLM trả về JSON hợp lệ cho nhiều loại input.

---

### Tuần 3: Thao tác Google Slides API

**Mục tiêu:** Biến JSON thành Google Slides thật.

| Nhiệm vụ | Mô tả | File liên quan |
| --------- | ------ | -------------- |
| Tìm hiểu SlidesApp | Tạo Presentation, thêm Slide | `slides-service.gs` |
| Tạo Title Slide | Layout TITLE, đặt tiêu đề + phụ đề | `createTitleSlide()` |
| Tạo Content Slide | Layout TITLE_AND_BODY, bullet points | `createContentSlide()` |
| Speaker Notes | Chèn ghi chú cho người trình bày | `slide.getNotesPage()` |
| Test tạo slides | Chạy `testCreateSlides()` | `tests/test-slides.gs` |

**Kết quả bàn giao:** Hàm nhận JSON → tạo Google Slides hoàn chỉnh.

---

### Tuần 4: Tính năng Customization

**Mục tiêu:** Giao diện cho người dùng tùy chỉnh slide.

| Nhiệm vụ | Mô tả | File liên quan |
| --------- | ------ | -------------- |
| Sidebar UI | Xây dựng giao diện nhập text, chọn options | `html/sidebar.html`, `js/sidebar.js` |
| Settings Dialog | Giao diện cài đặt API key, provider | `html/settings-dialog.html` |
| CSS styling | Giao diện đẹp, Google Add-on style | `html/css/styles.css` |
| Kết nối UI ↔ Backend | `google.script.run` gọi hàm GAS | `ui-service.gs` |
| Menu tùy chỉnh | Tạo menu Auto-Slide Creator | `main.gs :: onOpen()` |

**Kết quả bàn giao:** Add-on hoàn chỉnh với giao diện Sidebar.

---

### Tuần 5: Tối ưu & Đóng gói (Demo)

**Mục tiêu:** Xử lý lỗi, hoàn thiện, chuẩn bị demo.

| Nhiệm vụ | Mô tả | File liên quan |
| --------- | ------ | -------------- |
| Xử lý lỗi JSON | Retry khi LLM trả format sai | `utils.gs`, `main.gs` |
| Xử lý lỗi API | Thông báo lỗi rõ ràng cho user | `llm-service.gs` |
| XSS Protection | Escape HTML trong kết quả | `js/sidebar.js :: escapeHtml()` |
| Viết tài liệu | User manual, technical report | `docs/` |
| Chuẩn bị demo | Văn bản mẫu → Slides kết quả | `docs/samples/` |
| Quay video demo | "Chọn văn bản → Tùy chỉnh → Ra Slides" | `docs/demo-video-link.txt` |

**Kết quả bàn giao:**
- Link Google Apps Script chứa mã nguồn
- File tài liệu mẫu + Slides kết quả tự động
- Video demo

---

## 13. Phụ lục

### 13.1 Cấu trúc JSON Slide (Schema)

```json
{
  "title": "string — Tiêu đề bài trình bày",
  "slides": [
    {
      "title": "string — Tiêu đề slide",
      "content": ["string — Nội dung bullet 1", "string — Nội dung bullet 2"],
      "notes": "string (optional) — Ghi chú cho speaker",
      "image_prompt": "string (optional) — Mô tả hình minh hoạ (tiếng Anh)"
    }
  ]
}
```

### 13.2 Các API & endpoint

| Provider | Endpoint | Model |
| -------- | -------- | ----- |
| Gemini   | `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent` | gemini-pro |
| OpenAI   | `https://api.openai.com/v1/chat/completions` | gpt-4 |

### 13.3 Google Apps Script Quotas

| Giới hạn                | Giá trị           |
| ----------------------- | ------------------ |
| Thời gian chạy tối đa  | 6 phút / lần chạy |
| UrlFetchApp calls/ngày  | 20,000             |
| Properties storage      | 500KB / user       |
| Trigger hàng ngày       | 90 phút            |

### 13.4 Tài liệu tham khảo

- [Google Apps Script Reference](https://developers.google.com/apps-script/reference)
- [SlidesApp Class](https://developers.google.com/apps-script/reference/slides/slides-app)
- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [HTML Service](https://developers.google.com/apps-script/guides/html)
- [PropertiesService](https://developers.google.com/apps-script/reference/properties)
- [clasp GitHub](https://github.com/google/clasp)
- [Gemini API Docs](https://ai.google.dev/docs)
- [OpenAI API Docs](https://platform.openai.com/docs)

### 13.5 Lệnh clasp thường dùng

```bash
clasp login              # Đăng nhập Google
clasp logout             # Đăng xuất
clasp create             # Tạo project mới
clasp clone <id>         # Clone project hiện có
clasp push               # Đẩy code local → GAS
clasp pull               # Kéo code GAS → local
clasp open               # Mở project trên trình duyệt
clasp deployments        # Xem danh sách deployments
clasp deploy             # Tạo deployment mới
clasp logs               # Xem log (Stackdriver)
clasp run <functionName> # Chạy hàm từ CLI
clasp status             # Xem trạng thái file
```

---

> **Lưu ý cuối:** Hệ thống này là một Google Apps Script project. Toàn bộ code chạy trên Google Cloud — không cần server riêng, không cần hosting. Chỉ cần push code lên GAS, cấu hình API key, và sử dụng trực tiếp trong Google Slides/Docs.
