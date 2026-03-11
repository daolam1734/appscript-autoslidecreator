/**
 * Auto‑Slide Creator – main.gs
 * Hàm khởi chạy, menu và entry point chính.
 */

/**
 * Chạy khi mở tài liệu – tạo menu tuỳ chỉnh.
 */
function onOpen() {
  var ui = DocumentApp.getUi();
  ui.createMenu('Auto‑Slide Creator')
    .addItem('Mở Sidebar', 'showSidebar')
    .addItem('Cài đặt', 'showSettingsDialog')
    .addSeparator()
    .addItem('Giới thiệu', 'showAbout')
    .addToUi();
}

/**
 * Chạy khi cài đặt add-on.
 */
function onInstall(e) {
  onOpen(e);
}

/**
 * Hiển thị sidebar chính.
 */
function showSidebar() {
  var html = HtmlService.createHtmlOutputFromFile('sidebar')
    .setTitle('Auto‑Slide Creator')
    .setWidth(350);
  DocumentApp.getUi().showSidebar(html);
}

/**
 * Hiển thị hộp thoại cài đặt.
 */
function showSettingsDialog() {
  var html = HtmlService.createHtmlOutputFromFile('settings-dialog')
    .setWidth(450)
    .setHeight(400);
  DocumentApp.getUi().showModalDialog(html, 'Cài đặt');
}

/**
 * Hiển thị thông tin về add-on.
 */
function showAbout() {
  var ui = DocumentApp.getUi();
  ui.alert(
    'Auto‑Slide Creator',
    'Phiên bản: 1.2.0\nTự động tạo Google Slides từ văn bản bằng LLM.\n\nTính năng mới:\n- Tuân thủ 9 nguyên tắc thiết kế slide\n- Đề xuất theme màu và font chữ từ AI\n- Animation gợi ý',
    ui.ButtonSet.OK
  );
}

/**
 * Hàm chính: tạo slides từ văn bản đầu vào.
 * @param {string} inputText - Văn bản để tạo slides.
 * @param {Object} options - Tùy chọn (maxSlides, provider, customPrompt, themeColor).
 * @returns {Object} { success: boolean, url: string | error: string }
 */
function generateSlides(inputText, options) {
  try {
    Logger.log('Bắt đầu tạo slides từ văn bản: ' + inputText.substring(0, 100) + '...');
    
    // Xử lý văn bản dài: tóm tắt nếu cần
    var processedText = (typeof summarizeIfNeeded === 'function') ? summarizeIfNeeded(inputText) : inputText;
    
    // Gọi LLM để tạo JSON slides
    var slideJsonString = callLLM(processedText, options);
    Logger.log('Đã nhận JSON string từ LLM: ' + slideJsonString.substring(0, 200) + '...');
    
    // Parse JSON an toàn
    var slideJson;
    try {
      slideJson = JSON.parse(slideJsonString);
    } catch (parseError) {
      logError('Invalid JSON from LLM: ' + slideJsonString);
      return { success: false, error: 'AI trả về dữ liệu không đúng định dạng. Vui lòng thử lại.' };
    }
    
    // Validate cấu trúc cơ bản
    var validated = parseSlideJson(slideJsonString); // hàm này trả về object đã sửa lỗi nhẹ
    if (!validated) {
      return { success: false, error: 'Dữ liệu slide không hợp lệ, vui lòng kiểm tra lại prompt.' };
    }
    
    // Tạo slides từ JSON
    var url = createSlidesFromJson(validated, options);
    Logger.log('Đã tạo slides thành công: ' + url);
    
    return { success: true, url: url };
  } catch (e) {
    Logger.log('Lỗi tạo slides: ' + e.message);
    return { success: false, error: e.message };
  }
}