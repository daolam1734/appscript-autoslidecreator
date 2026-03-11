/**
 * Auto‑Slide Creator – utils.gs
 * Hàm tiện ích: kiểm tra JSON, ghi log, xử lý lỗi.
 */

function extractJsonFromText(text) {
  var jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) return jsonMatch[1].trim();

  var startIdx = text.indexOf('{');
  var endIdx = text.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return text.substring(startIdx, endIdx + 1);
  }
  return text.trim();
}

function parseSlideJson(jsonStr) {
  try {
    var data = JSON.parse(jsonStr);

    if (!data.slides || !Array.isArray(data.slides)) {
      logError('JSON thiếu trường "slides" hoặc không phải array.');
      return null;
    }

    // Đảm bảo các trường cơ bản
    for (var i = 0; i < data.slides.length; i++) {
      var slide = data.slides[i];
      if (!slide.title) slide.title = 'Slide ' + (i + 1);
      if (!slide.content) slide.content = [];
      if (!Array.isArray(slide.content)) slide.content = [String(slide.content)];
    }

    // Kiểm tra theme_suggestion (không bắt buộc)
    if (data.theme_suggestion) {
      if (!data.theme_suggestion.color_palette) data.theme_suggestion.color_palette = [DEFAULT_THEME_COLOR];
      if (!data.theme_suggestion.font_family) data.theme_suggestion.font_family = DEFAULT_FONT_FAMILY;
    }

    return data;
  } catch (e) {
    logError('Lỗi parse JSON: ' + e.message);
    return null;
  }
}

function logInfo(message) { if (DEBUG_MODE) Logger.log('[INFO] ' + message); }
function logError(message) { Logger.log('[ERROR] ' + message); }
function logWarn(message) { Logger.log('[WARN] ' + message); }

function truncateText(text, maxLength = 5000) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '\n\n[... Văn bản đã bị cắt bớt ...]';
}