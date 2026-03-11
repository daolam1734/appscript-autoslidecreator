/**
 * Auto‑Slide Creator – sidebar.js
 * JavaScript riêng cho sidebar frontend.
 */

/**
 * Tạo slides từ văn bản nhập vào.
 */
function generate() {
  var inputText = document.getElementById('inputText').value.trim();
  if (!inputText) {
    showResult('Vui lòng nhập văn bản.', false);
    return;
  }

  var formData = {
    inputText: inputText,
    maxSlides: document.getElementById('maxSlides').value,
    presentationTone: document.getElementById('presentationTone').value,
    colorTheme: document.getElementById('colorTheme').value,
    customPrompt: document.getElementById('customPrompt').value.trim(),
    provider: document.getElementById('provider').value
  };

  setLoading(true);
  google.script.run
    .withSuccessHandler(onSuccess)
    .withFailureHandler(onFailure)
    .handleGenerateRequest(formData);
}

/**
 * Lấy văn bản đang chọn trong Google Docs.
 */
function getSelection() {
  google.script.run
    .withSuccessHandler(function (text) {
      if (text) {
        document.getElementById('inputText').value = text;
      } else {
        showResult('Không tìm thấy văn bản đang chọn.', false);
      }
    })
    .withFailureHandler(onFailure)
    .getSelectedText();
}

/**
 * Xử lý kết quả thành công.
 */
function onSuccess(result) {
  setLoading(false);
  if (result.success) {
    showResult(
      '✅ Tạo slides thành công!<br><a href="' + escapeHtml(result.url) + '" target="_blank">Mở Google Slides</a>',
      true
    );
  } else {
    showResult('❌ ' + escapeHtml(result.error), false);
  }
}

/**
 * Xử lý lỗi.
 */
function onFailure(error) {
  setLoading(false);
  showResult('❌ Lỗi: ' + escapeHtml(error.message), false);
}

/**
 * Hiển thị thông báo kết quả.
 */
function showResult(message, success) {
  var el = document.getElementById('result');
  el.innerHTML = message;
  el.className = 'result ' + (success ? 'success' : 'error');
  el.style.display = 'block';
}

/**
 * Bật/tắt trạng thái loading.
 */
function setLoading(loading) {
  document.getElementById('loader').style.display = loading ? 'block' : 'none';
  document.getElementById('btnGenerate').disabled = loading;
  if (loading) {
    document.getElementById('result').style.display = 'none';
  }
}

/**
 * Escape HTML để tránh XSS.
 */
function escapeHtml(text) {
  if (!text) return '';
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}
