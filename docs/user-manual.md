# Hướng dẫn sử dụng Auto‑Slide Creator

## 1. Giới thiệu

Auto‑Slide Creator là một add-on cho Google Docs/Slides, giúp bạn tự động tạo bài trình bày (Google Slides) từ tài liệu văn bản bằng cách sử dụng LLM (Large Language Model).

## 2. Cài đặt

### 2.1 Cài đặt từ Google Workspace Marketplace
_(Sẽ cập nhật khi publish)_

### 2.2 Cài đặt thủ công
1. Mở Google Apps Script Editor
2. Copy toàn bộ code từ thư mục `src/` vào project
3. Copy các file HTML từ thư mục `html/` vào project
4. Cấu hình API key trong `constants.gs`

## 3. Sử dụng

### 3.1 Mở Sidebar
- Trong Google Docs/Slides, vào menu **Auto‑Slide Creator** → **Mở Sidebar**

### 3.2 Nhập văn bản
- **Cách 1**: Dán trực tiếp văn bản vào ô nhập liệu trong sidebar
- **Cách 2**: Chọn (highlight) văn bản trong Google Docs

### 3.3 Cấu hình (tuỳ chọn)
- Chọn số slide tối đa
- Chọn theme/layout mong muốn
- Tuỳ chỉnh prompt (nâng cao)

### 3.4 Tạo Slides
1. Nhấn nút **Tạo Slides**
2. Chờ hệ thống xử lý (thường 10-30 giây)
3. Google Slides mới sẽ được tạo tự động
4. Link slides sẽ hiển thị trong sidebar

## 4. Xử lý lỗi thường gặp

| Lỗi | Nguyên nhân | Giải pháp |
|------|------------|-----------|
| API key không hợp lệ | Key sai hoặc hết hạn | Kiểm tra lại API key |
| Timeout | Văn bản quá dài | Rút gọn văn bản hoặc chia nhỏ |
| JSON parse error | LLM trả về format sai | Thử lại hoặc điều chỉnh prompt |

## 5. FAQ

**Q: Có mất phí không?**
A: Add-on miễn phí, nhưng bạn cần có API key của LLM (có thể mất phí tuỳ provider).

**Q: Hỗ trợ ngôn ngữ nào?**
A: Hỗ trợ tiếng Việt và tiếng Anh (tuỳ vào khả năng của LLM).
