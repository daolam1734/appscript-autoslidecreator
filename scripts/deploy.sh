#!/bin/bash
# Auto‑Slide Creator – deploy.sh
# Đẩy code lên Google Apps Script bằng clasp.

echo "=== Auto‑Slide Creator – Deploy ==="

# Kiểm tra clasp đã cài đặt chưa
if ! command -v clasp &> /dev/null; then
    echo "❌ clasp chưa được cài đặt. Chạy: npm install -g @google/clasp"
    exit 1
fi

# Kiểm tra đăng nhập
echo "📋 Kiểm tra đăng nhập clasp..."
clasp login --status 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️ Chưa đăng nhập. Đang mở trình duyệt..."
    clasp login
fi

# Push code
echo "🚀 Đang đẩy code lên Google Apps Script..."
clasp push

if [ $? -eq 0 ]; then
    echo "✅ Deploy thành công!"
    echo "📌 Mở project: clasp open"
else
    echo "❌ Deploy thất bại. Kiểm tra lại cấu hình clasp.json."
    exit 1
fi
