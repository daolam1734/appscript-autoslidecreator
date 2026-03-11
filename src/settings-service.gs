/**
 * Auto-Slide Creator – settings-service.gs
 * Quản lý cài đặt, API keys và properties của hệ thống.
 */

/**
 * Lấy API key LLM từ ScriptProperties (key dùng chung).
 * @returns {string} API key.
 * @throws {Error} Nếu chưa cấu hình API key.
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
 * Lấy Unsplash API key từ ScriptProperties (ưu tiên) hoặc UserProperties (fallback).
 * @returns {string|null} API key hoặc null.
 */
function getUnsplashKey() {
  // Check ScriptProperties first (shared key)
  var scriptKey = PropertiesService.getScriptProperties().getProperty(PROP_UNSPLASH_KEY);
  if (scriptKey) {
    return scriptKey;
  }

  // Fallback to UserProperties (personal key)
  return PropertiesService.getUserProperties().getProperty(PROP_UNSPLASH_KEY);
}

/**
 * Lưu Unsplash API key vào ScriptProperties (key dùng chung).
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

/**
 * Xóa tất cả cài đặt của người dùng (reset về mặc định).
 */
function resetUserSettings() {
  PropertiesService.getUserProperties().deleteProperty(PROP_USER_SETTINGS);
}

/**
 * Kiểm tra trạng thái API keys để hiển thị trong UI.
 * @returns {Object} Trạng thái các API keys.
 */
function checkApiKeyStatus() {
  var status = {
    hasApiKey: false,
    hasUnsplashKey: false,
    apiKeySource: null,
    unsplashKeySource: null
  };

  try {
    // Check LLM API key (UserProperties only)
    var apiKey = PropertiesService.getUserProperties().getProperty(PROP_API_KEY);
    if (apiKey) {
      status.hasApiKey = true;
      status.apiKeySource = 'personal';
    }
  } catch (e) {
    // Ignore errors
  }

  try {
    // Check Unsplash key (ScriptProperties first, then UserProperties)
    var scriptKey = PropertiesService.getScriptProperties().getProperty(PROP_UNSPLASH_KEY);
    if (scriptKey) {
      status.hasUnsplashKey = true;
      status.unsplashKeySource = 'shared';
    } else {
      var userKey = PropertiesService.getUserProperties().getProperty(PROP_UNSPLASH_KEY);
      if (userKey) {
        status.hasUnsplashKey = true;
        status.unsplashKeySource = 'personal';
      }
    }
  } catch (e) {
    // Ignore errors
  }

  return status;
}