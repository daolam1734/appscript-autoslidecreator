/**
 * Auto‑Slide Creator – ui-service.gs
 * Xây dựng sidebar/dialog, xử lý sự kiện giao diện.
 */

/**
 * Xử lý yêu cầu tạo slides từ sidebar.
 */
function handleGenerateRequest(formData) {
  try {
    var inputText = formData.inputText;
    if (!inputText || inputText.trim() === '') {
      return { success: false, error: 'Vui lòng nhập văn bản.' };
    }

    var options = {
      maxSlides: parseInt(formData.maxSlides, 10) || DEFAULT_MAX_SLIDES,
      provider: formData.provider || LLM_PROVIDER,
      customPrompt: formData.customPrompt || '',
      themeColor: formData.themeColor || DEFAULT_THEME_COLOR
    };

    return generateSlides(inputText, options);
  } catch (e) {
    logError('handleGenerateRequest error: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Xử lý lưu cài đặt từ dialog.
 */
function handleSaveSettings(settingsData) {
  try {
    if (settingsData.apiKey && settingsData.apiKey.trim() !== '') {
      saveApiKey(settingsData.apiKey);
    }

    if (settingsData.unsplashKey && settingsData.unsplashKey.trim() !== '') {
      saveUnsplashKey(settingsData.unsplashKey);
    }

    var settings = {
      maxSlides: parseInt(settingsData.maxSlides, 10) || DEFAULT_MAX_SLIDES,
      provider: settingsData.provider || LLM_PROVIDER
    };
    saveUserSettings(settings);

    return { success: true, message: 'Đã lưu cài đặt.' };
  } catch (e) {
    logError('handleSaveSettings error: ' + e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Lấy cài đặt hiện tại.
 */
function getCurrentSettings() {
  var settings = getUserSettings();
  
  var hasApiKey = !!PropertiesService.getScriptProperties().getProperty(PROP_API_KEY);
  var hasUnsplashKey = !!PropertiesService.getScriptProperties().getProperty(PROP_UNSPLASH_KEY);
  
  settings.hasApiKey = hasApiKey;
  settings.hasUnsplashKey = hasUnsplashKey;
  return settings;
}

/**
 * Lấy nội dung văn bản đang chọn (chuyển sang docs-service).
 */
function getSelectedText() {
  return getSelectedTextFromDoc();
}

/**
 * Lấy toàn bộ văn bản (chuyển sang docs-service).
 */
function getFullDocumentText() {
  return getFullDocumentTextFromDoc();
}