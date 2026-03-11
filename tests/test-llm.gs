/**
 * Auto‑Slide Creator – test-llm.gs
 * Kiểm thử kết nối và gọi LLM API.
 */

/**
 * Test gọi LLM API với văn bản mẫu.
 * Chạy hàm này trực tiếp trong Google Apps Script Editor.
 */
function testCallLLM() {
  var inputText = 'Trí tuệ nhân tạo là lĩnh vực khoa học máy tính tập trung vào tạo hệ thống thông minh.';
  var options = { maxSlides: 3 };

  try {
    var result = callLLM(inputText, options);
    Logger.log('=== KẾT QUẢ GỌI LLM ===');
    Logger.log(result);

    // Kiểm tra parse JSON
    var parsed = JSON.parse(result);
    Logger.log('=== PARSE JSON THÀNH CÔNG ===');
    Logger.log('Tiêu đề: ' + parsed.title);
    Logger.log('Số slides: ' + (parsed.slides ? parsed.slides.length : 0));
  } catch (e) {
    Logger.log('=== LỖI ===');
    Logger.log(e.message);
  }
}

/**
 * Test API key đã được cấu hình chưa.
 */
function testApiKey() {
  try {
    var key = getApiKey();
    Logger.log('API key đã được cấu hình (độ dài: ' + key.length + ')');
  } catch (e) {
    Logger.log('Chưa cấu hình API key: ' + e.message);
  }
}

/**
 * Test getCurrentSettings function.
 */
function testCurrentSettings() {
  try {
    var settings = getCurrentSettings();
    Logger.log('=== CURRENT SETTINGS ===');
    Logger.log('hasApiKey: ' + settings.hasApiKey);
    Logger.log('hasUnsplashKey: ' + settings.hasUnsplashKey);
    Logger.log('maxSlides: ' + settings.maxSlides);
    Logger.log('provider: ' + settings.provider);
  } catch (e) {
    Logger.log('Lỗi test settings: ' + e.message);
  }
}

/**
 * Test settings service functions.
 */
function testSettingsService() {
  try {
    Logger.log('=== TESTING SETTINGS SERVICE ===');
    
    // Test checkApiKeyStatus
    var status = checkApiKeyStatus();
    Logger.log('API Key Status:');
    Logger.log('  hasApiKey: ' + status.hasApiKey);
    Logger.log('  hasUnsplashKey: ' + status.hasUnsplashKey);
    Logger.log('  apiKeySource: ' + status.apiKeySource);
    Logger.log('  unsplashKeySource: ' + status.unsplashKeySource);
    
    // Test getUserSettings
    var settings = getUserSettings();
    Logger.log('User Settings:');
    Logger.log('  maxSlides: ' + settings.maxSlides);
    Logger.log('  provider: ' + settings.provider);
    
  } catch (e) {
    Logger.log('Lỗi test settings service: ' + e.message);
  }
}

/**
 * Test build prompt.
 */
function testBuildPrompt() {
  var inputText = 'Đây là văn bản thử nghiệm.';
  var options = { maxSlides: 5 };
  var prompt = buildPrompt(inputText, options);
  Logger.log('=== PROMPT ===');
  Logger.log(prompt);
}
