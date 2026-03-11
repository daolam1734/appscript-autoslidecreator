/**
 * Auto‑Slide Creator – docs-service.gs
 * Tương tác với Google Docs để lấy văn bản.
 */

function getSelectedTextFromDoc() {
  try {
    var doc = DocumentApp.getActiveDocument();
    var selection = doc.getSelection();
    
    if (selection) {
      var elements = selection.getRangeElements();
      var texts = [];
      for (var i = 0; i < elements.length; i++) {
        var rangeElement = elements[i];
        var element = rangeElement.getElement();
        
        if (element.asText) {
          var text = element.asText().getText();
          if (rangeElement.isPartial()) {
            var startIndex = rangeElement.getStartOffset();
            var endIndex = rangeElement.getEndOffsetInclusive();
            text = text.substring(startIndex, endIndex + 1);
          }
          if (text.trim()) texts.push(text);
        }
      }
      if (texts.length > 0) return texts.join('\n');
    }
    
    var cursor = doc.getCursor();
    if (cursor) {
      var element = cursor.getElement();
      if (element.asText) {
        return element.asText().getText();
      }
    }
  } catch (e) {
    logError('Lỗi trong getSelectedTextFromDoc: ' + e.message);
  }
  return '';
}

function getFullDocumentTextFromDoc() {
  try {
    var doc = DocumentApp.getActiveDocument();
    var body = doc.getBody();
    return body.getText().trim();
  } catch (e) {
    logError('getFullDocumentTextFromDoc error: ' + e.message);
    return '';
  }
}