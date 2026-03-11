/**
 * Auto‑Slide Creator – slide-types.js
 * Định nghĩa kiểu dữ liệu (JSDoc) cho cấu trúc slide.
 */

/**
 * @typedef {Object} SlideItem
 * @property {string} title - Tiêu đề slide.
 * @property {string[]} content - Danh sách nội dung (bullet points).
 * @property {string} [notes] - Ghi chú cho người trình bày (speaker notes).
 */

/**
 * @typedef {Object} PresentationData
 * @property {string} title - Tiêu đề bài trình bày.
 * @property {SlideItem[]} slides - Danh sách các slide.
 */

/**
 * @typedef {Object} GenerateOptions
 * @property {number} [maxSlides=10] - Số slide tối đa.
 * @property {string} [provider='gemini'] - LLM provider ('gemini' hoặc 'openai').
 * @property {string} [theme] - Theme/layout cho slides.
 */

/**
 * @typedef {Object} GenerateResult
 * @property {boolean} success - Thành công hay không.
 * @property {string} [url] - URL của Google Slides (khi thành công).
 * @property {string} [error] - Thông báo lỗi (khi thất bại).
 */

/**
 * @typedef {Object} UserSettings
 * @property {number} maxSlides - Số slide tối đa.
 * @property {string} provider - LLM provider.
 * @property {boolean} [hasApiKey] - Đã cấu hình API key chưa.
 */

/**
 * Ví dụ JSON output từ LLM:
 *
 * {
 *   "title": "Giới thiệu về Trí tuệ nhân tạo",
 *   "slides": [
 *     {
 *       "title": "Trí tuệ nhân tạo là gì?",
 *       "content": [
 *         "AI là lĩnh vực khoa học máy tính",
 *         "Tạo hệ thống thông minh như con người"
 *       ],
 *       "notes": "Giới thiệu tổng quan về AI",
 *       "image_prompt": "A futuristic AI brain concept illustration"
 *     },
 *     {
 *       "title": "Các nhánh chính của AI",
 *       "content": [
 *         "Machine Learning",
 *         "Deep Learning",
 *         "NLP",
 *         "Computer Vision"
 *       ],
 *       "notes": "Trình bày các nhánh chính",
 *       "image_prompt": "Mind map of AI branches"
 *     }
 *   ]
 * }
 */
