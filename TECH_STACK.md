# Auto Slide Creator - Tech Stack

## 📋 Tổng quan

Auto Slide Creator là một Google Workspace Add-on được xây dựng để tự động chuyển đổi văn bản thành bài trình bày Google Slides chuyên nghiệp với khả năng AI và tự động thêm hình ảnh minh họa.

## 🛠️ Tech Stack

### 1. **Google Apps Script (GAS)**
**Lý do chọn:**
- **Tích hợp native** với Google Workspace (Docs, Slides)
- **Không cần server** - chạy trực tiếp trên Google Cloud
- **API đầy đủ** cho Slides, Docs, Drive
- **Bảo mật cao** - Google quản lý authentication và permissions
- **Dễ deploy** - chỉ cần upload code lên Google

### 2. **Google Gemini 2.5 Flash Lite**
**Lý do chọn:**
- **Miễn phí** cho usage thấp (thích hợp cho add-on)
- **Hiệu suất cao** - xử lý ngôn ngữ tự nhiên nhanh
- **Hỗ trợ JSON output** - dễ parse thành cấu trúc slide
- **Tiếng Việt tốt** - hiểu và xử lý ngôn ngữ Việt Nam
- **Google ecosystem** - tích hợp mượt mà với GAS

### 3. **Unsplash API**
**Lý do chọn:**
- **Ảnh chất lượng cao** - thư viện ảnh miễn phí lớn nhất
- **API đơn giản** - dễ implement search và random
- **Orientation control** - landscape phù hợp với slides
- **Fallback support** - source.unsplash.com khi không có API key
- **Creative Commons** - an toàn về bản quyền

### 4. **SlidesApp (Google Slides API)**
**Lý do chọn:**
- **API native** - không cần external libraries
- **Full control** - tạo, chỉnh sửa slides programmatically
- **Layout support** - predefined layouts (TITLE_AND_BODY, etc.)
- **Rich formatting** - font, color, bullet points
- **Performance** - optimized cho Google ecosystem

### 5. **Clasp (Command Line Apps Script Projects)**
**Lý do chọn:**
- **Local development** - code trên máy local, sync lên GAS
- **Git integration** - version control đầy đủ
- **TypeScript support** - type checking và IntelliSense
- **Testing** - chạy tests locally trước khi deploy
- **Open source** - Google chính thức support

### 6. **JavaScript ES6+**
**Lý do chọn:**
- **GAS support** - ES6+ features được support đầy đủ
- **Modern syntax** - arrow functions, template literals, destructuring
- **Async/await** - xử lý promises clean
- **JSON native** - parse/stringify built-in
- **Ubiquitous** - developer ecosystem lớn

### 7. **HTML5/CSS3 (UI Components)**
**Lý do chọn:**
- **GAS compatible** - HtmlService render HTML/CSS
- **Responsive design** - sidebar add-on cần responsive
- **Modern CSS** - Grid, Flexbox cho layouts phức tạp
- **No frameworks** - tránh dependencies, keep simple
- **Google Material Design** - consistent với Workspace

## 📁 File Structure

```
src/  (tên file sắp xếp theo thứ tự alphabet giúp dễ đọc)
├── constants.gs          # System constants & configuration
├── document-service.gs   # Google Docs operations
├── llm-service.gs        # AI/LLM integration (Gemini, OpenAI) – chứa summarizeIfNeeded
├── main.gs               # Entry point, menu, initialization (có gọi summarizeIfNeeded)
├── settings-service.gs   # API keys & user settings management
├── slides-service.gs     # Google Slides creation and manipulation
├── ui-service.gs         # UI handlers, dialogs (kéo các hàm Docs vào đây)
└── utils.gs              # Helper functions, logging
└── types/
    └── slide-types.js # TypeScript definitions

html/
├── sidebar.html       # Main UI sidebar
├── settings-dialog.html # Settings dialog
└── css/
    └── styles.css     # UI styling

tests/
├── test-llm.gs        # LLM service tests
└── test-slides.gs     # Slides service tests

config/
├── api-keys.json.example # API key template
└── clasp.json         # Clasp configuration

docs/                   # Documentation
├── user-manual.md
├── technical-report.md
└── samples/
    ├── input-document.txt
    └── example-output.json
```

### **Service Architecture:**
- **main.gs**: Application entry point và menu system
- **settings-service.gs**: API keys và user settings management
- **ui-service.gs**: User interface handlers và dialogs
- **document-service.gs**: Google Docs text extraction và processing
- **llm-service.gs**: AI model integration và prompt engineering
- **slides-service.gs**: Slides creation, layout và image insertion
- **constants.gs**: System constants và configuration values
- **utils.gs**: Shared utilities, logging và error handling

## 📊 Performance Considerations

### **Serverless Benefits:**
- **Zero maintenance** - Google quản lý infrastructure
- **Auto-scaling** - handle traffic spikes automatically
- **Cost-effective** - chỉ trả cho usage thực tế

### **Caching Strategy:**
- **Properties Service** - cache API keys và settings
- **Memory optimization** - process slides incrementally

### **Error Handling Strategy:**
- **Unified Format**: Tất cả service trả về `{success: boolean, data?: any, error?: string}`
- **Try/Catch Blocks**: Mỗi function có error handling đầy đủ
- **User-Friendly Messages**: Lỗi được dịch sang tiếng Việt với hướng dẫn rõ ràng
- **Logging**: Tất cả lỗi được log với `logError()` cho debugging
- **Graceful Degradation**: Hệ thống tiếp tục hoạt động khi có lỗi non-critical

### **Theme Support:**
- Theme color từ sidebar áp dụng cho **màu nền slide**, **màu tiêu đề** và **chấm đầu dòng**
- Màu bullets sẽ theo color chính để tạo sự đồng nhất
- Master slide vẫn là hướng nâng cao (sẽ triển khai trong tương lai)

## 🔒 Security

### **Authentication:**
- **OAuth 2.0** - Google-managed authentication
- **Scoped permissions** - chỉ access cần thiết
- **API key storage** - Gemini: UserProperties (per-user), Unsplash: ScriptProperties (shared)

### **Data Privacy:**
- **No data storage** - không lưu user content
- **Client-side processing** - sensitive data không leave browser
- **HTTPS only** - all API calls encrypted

## 🚀 Deployment

### **CI/CD Pipeline:**
- **Clasp push** - automated deployment
- **Version control** - Git-based development
- **Testing** - automated test suite

### **Monitoring:**
- **GAS logs** - built-in logging và monitoring
- **Error reporting** - automatic error tracking
- **Usage analytics** - Google Workspace admin console

## 🔄 Future Considerations

### **Scalability:**
- **Modular architecture** - dễ thêm features mới
- **API abstraction** - dễ switch providers (OpenAI, Claude)
- **Batch processing** - handle large documents

### **Extensibility:**
- **Plugin system** - third-party integrations
- **Custom layouts** - user-defined slide templates
- **Multi-language** - support thêm ngôn ngữ

---

*Tech stack được thiết kế để tối ưu cho Google Workspace ecosystem, đảm bảo performance, security và ease of development.*