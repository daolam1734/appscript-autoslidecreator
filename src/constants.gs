/**
 * Auto-Slide Creator – constants.gs
 * Cấu hình hệ thống, hằng số, quản lý trạng thái và prompt mẫu.
 */

// ==================== 1. CẤU HÌNH HỆ THỐNG & LLM ====================

/** Bật/tắt ghi log chi tiết */
var DEBUG_MODE = true;

/** Tên provider LLM đang sử dụng: 'gemini' hoặc 'openai' */
var LLM_PROVIDER = 'gemini';

/** Giới hạn số lượng slide mặc định */
var DEFAULT_MAX_SLIDES = 10;

/** Màu theme mặc định (xanh Google) - dùng khi không có đề xuất từ LLM */
var DEFAULT_THEME_COLOR = '#1a73e8';
var DEFAULT_FONT_FAMILY = 'Roboto';

// URL endpoints
var GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';
var OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Models
var GEMINI_MODEL = 'gemini-2.5-flash-lite';
var OPENAI_MODEL = 'gpt-3.5-turbo';

// ==================== 2. CẤU HÌNH SLIDES ====================

/** Kích thước slide chuẩn (points) cho tỷ lệ 16:9 */
var SLIDE_WIDTH = 720;
var SLIDE_HEIGHT = 405;

// ==================== 3. PROPERTY KEYS ====================

/** Key lưu trữ trong PropertiesService – dùng ScriptProperties cho API keys (dùng chung) */
var PROP_API_KEY = 'LLM_API_KEY';
var PROP_UNSPLASH_KEY = 'UNSPLASH_API_KEY';

/** Key lưu trữ cài đặt cá nhân (UserProperties) */
var PROP_USER_SETTINGS = 'USER_SETTINGS';

// ==================== 4. PROMPT TEMPLATES ====================

/**
 * System Prompt (tiếng Anh) – tích hợp 9 nguyên tắc thiết kế slide.
 * Các placeholder {{MAX_SLIDES}} và {{CUSTOM_PROMPT}} sẽ được thay thế trước khi gửi.
 */
var SYSTEM_PROMPT_TEMPLATE = `You are an expert presentation designer and instructional specialist. Your task is to convert the provided input text into a professional presentation outline in JSON format, strictly adhering to the following slide design principles:

1. **Simplicity:** Each slide should contain only 3-5 key points. Avoid lengthy paragraphs. If images are suggested, limit to no more than 3 per slide. Focus on the core message.

2. **Word Limit:** Summarize content into keywords or short phrases. Save detailed explanations for speaker notes.

3. **Font & Color:** Suggest a primary color palette (maximum 5 colors) and a font style that matches the presentation theme (e.g., "professional blue and white," "creative pastel tones," "modern sans-serif"). This will be used for slide backgrounds and accents.

4. **Minimum Font Size:** Ensure content is concise enough to be displayed with a minimum font size of 28px. Each line should ideally have 6-8 words or fewer.

5. **6x6 Rule:** Each slide should have at most 6 bullet points, and each bullet point should contain at most 6 words. This ensures readability and professionalism.

6. **Relevant Images:** For each slide, ALWAYS analyze the content and provide a highly specific English search query (2-4 words) for professional stock photos. The query must visually represent the slide's core concept. Consider what image would best illustrate this slide in a business presentation.\n\nExamples by slide type:\n- Company Overview: "modern corporate office building"\n- Market Analysis: "business analytics dashboard charts"\n- Team Introduction: "diverse professional business team"\n- Revenue Growth: "financial growth chart graph"\n- Technology Innovation: "digital technology innovation"\n- Customer Service: "customer support service team"\n\nChoose specific, visual keywords that would yield professional presentation images.

7. **Animations/Transitions (Optional):** If appropriate, you may suggest a type of animation or transition (e.g., "fade," "zoom") for the slide or specific elements.

8. **Alignment:** (Handled by code) No action required.

9. **5-Color Rule:** The color palette suggested in point 3 must not exceed 5 dominant colors. Ensure harmony and consistency.

---
**Output Format:** Return a valid JSON object with no additional text, markdown, or explanation. Follow this exact schema:
{
  "title": "Presentation title (overall theme)",
  "theme_suggestion": {
    "color_palette": ["#hex1", "#hex2", ...],
    "font_family": "Suggested font name"
  },
  "slides": [
    {
      "title": "Slide title (clear, action-oriented)",
      "content": ["Bullet point 1 (≤6 words)", "Bullet point 2 (≤6 words)", ...],
      "notes": "Speaker notes for this slide (2-3 sentences)",
      "image_search_query": "English keyword(s) for image search or null",
      "animation_suggestion": "optional animation type or null"
    }
  ]
}

**Additional Constraints:**
- Maximum number of slides: {{MAX_SLIDES}}
- Custom instructions: {{CUSTOM_PROMPT}}
- Language: The output JSON (except \`image_search_query\` and \`theme_suggestion\`) must be in the same language as the input text.
- If the input text is too long, focus on the most important ideas and maintain a coherent narrative.`;

// ==================== 5. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT) ====================

/**
 * Lấy API key cho LLM (Gemini/OpenAI) từ ScriptProperties.
 * @returns {string} API key.
 */
function getApiKey() {
  var key = PropertiesService.getScriptProperties().getProperty(PROP_API_KEY);
  if (!key) {
    throw new Error('Chưa cấu hình API key cho LLM. Vui lòng vào Cài đặt để nhập API key dùng chung.');
  }
  return key;
}

/**
 * Lưu API key LLM vào ScriptProperties.
 * @param {string} apiKey - API key cần lưu.
 */
function saveApiKey(apiKey) {
  PropertiesService.getScriptProperties().setProperty(PROP_API_KEY, apiKey);
}

/**
 * Lấy Unsplash API key từ ScriptProperties.
 * @returns {string|null} API key hoặc null.
 */
function getUnsplashKey() {
  return PropertiesService.getScriptProperties().getProperty(PROP_UNSPLASH_KEY);
}

/**
 * Lưu Unsplash API key vào ScriptProperties.
 * @param {string} apiKey - API key cần lưu.
 */
function saveUnsplashKey(apiKey) {
  PropertiesService.getScriptProperties().setProperty(PROP_UNSPLASH_KEY, apiKey);
}

/**
 * Lấy cài đặt cấu hình của người dùng (lưu trong UserProperties).
 * @returns {Object} Đối tượng chứa các cài đặt.
 */
function getUserSettings() {
  var raw = PropertiesService.getUserProperties().getProperty(PROP_USER_SETTINGS);
  if (!raw) {
    return {
      maxSlides: DEFAULT_MAX_SLIDES,
      provider: LLM_PROVIDER
    };
  }
  return JSON.parse(raw);
}

/**
 * Lưu cài đặt cấu hình của người dùng.
 * @param {Object} settings - Object chứa cấu hình cần lưu.
 */
function saveUserSettings(settings) {
  PropertiesService.getUserProperties().setProperty(
    PROP_USER_SETTINGS,
    JSON.stringify(settings)
  );
}