# Báo cáo kỹ thuật – Auto‑Slide Creator

## 1. Tổng quan kiến trúc

Auto‑Slide Creator sử dụng kiến trúc client-server đơn giản trên nền tảng Google Apps Script:

```
[Google Docs/Slides] → [Sidebar UI] → [Apps Script Backend] → [LLM API]
                                              ↓
                                    [Google Slides API]
```

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
|-----------|-----------|
| Backend | Google Apps Script |
| Frontend | HTML/CSS/JS (trong GAS) |
| LLM | Gemini API / OpenAI API |
| Slides | Google Slides API (SlidesApp) |
| Deploy | clasp CLI |

## 3. Luồng xử lý chính

1. Người dùng nhập văn bản qua Sidebar
2. `ui-service.gs` gửi văn bản đến `llm-service.gs`
3. `llm-service.gs` gọi LLM API với prompt template từ `prompts/`
4. LLM trả về JSON mô tả cấu trúc slide
5. `slides-service.gs` sử dụng SlidesApp để tạo Google Slides
6. Trả link slides về cho người dùng qua Sidebar

## 4. Cấu trúc dữ liệu slide (JSON)

```json
{
  "title": "Tiêu đề bài trình bày",
  "slides": [
    {
      "title": "Tiêu đề slide",
      "content": ["Nội dung 1", "Nội dung 2"],
      "notes": "Ghi chú cho người trình bày",
      "image_prompt": "Mô tả hình ảnh minh hoạ"
    }
  ]
}
```

## 5. Bảo mật

- API key được lưu trong `PropertiesService` (không hard-code)
- File `config/api-keys.json` nằm trong `.gitignore`
- Không truyền dữ liệu nhạy cảm qua client-side

## 6. Hạn chế và hướng phát triển

### Hạn chế
- Phụ thuộc vào quota của Google Apps Script (6 phút/lần chạy)
- Chất lượng slide phụ thuộc vào LLM
- Chưa hỗ trợ hình ảnh tự động

### Hướng phát triển
- Tích hợp tạo hình ảnh (DALL‑E, Unsplash API)
- Hỗ trợ nhiều template slide
- Export sang PowerPoint (.pptx)
