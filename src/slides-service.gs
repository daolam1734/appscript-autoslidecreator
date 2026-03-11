/**
 * Auto-Slide Creator – slides-service.gs
 * Tạo Google Slides từ dữ liệu JSON, áp dụng theme và các nguyên tắc thiết kế.
 */

/**
 * Tạo Google Slides từ dữ liệu JSON.
 * @param {Object} slideData - Dữ liệu slide theo cấu trúc mới (có theme_suggestion, slides).
 * @param {Object} options - Tùy chọn từ người dùng (themeColor, fontSize, fontFamily, ...)
 * @returns {string} URL của Google Slides đã tạo.
 */
function createSlidesFromJson(slideData, options) {
  try {
    if (!slideData || typeof slideData !== 'object') {
      throw new Error('slideData phải là một object hợp lệ');
    }

    if (!slideData.slides || !Array.isArray(slideData.slides)) {
      throw new Error('slideData.slides phải là một mảng');
    }

    var presentationTitle = slideData.title || 'Auto-Slide Creator Presentation';
    logInfo('Bắt đầu tạo Presentation: ' + presentationTitle);

    // Tạo Presentation mới
    var presentation = SlidesApp.create(presentationTitle);
    var presentationId = presentation.getId();
    logInfo('Đã tạo Presentation với ID: ' + presentationId);

    presentation.saveAndClose();
    Utilities.sleep(2000);
    presentation = SlidesApp.openById(presentationId);

    // Xác định theme: ưu tiên người dùng chọn, nếu không thì dùng đề xuất từ LLM, cuối cùng là mặc định
    var themeColor = options.themeColor || 
                     (slideData.theme_suggestion && slideData.theme_suggestion.color_palette && slideData.theme_suggestion.color_palette[0]) || 
                     DEFAULT_THEME_COLOR;
    var fontFamily = (slideData.theme_suggestion && slideData.theme_suggestion.font_family) || DEFAULT_FONT_FAMILY;

    // Tạo màu nền nhạt từ themeColor
    var lightBgColor = lightenColor(themeColor, 0.9);

    var slidesArray = slideData.slides;
    for (var i = 0; i < slidesArray.length; i++) {
      var slideDataItem = slidesArray[i];

      if (!slideDataItem || typeof slideDataItem !== 'object') {
        logWarn('Bỏ qua slide thứ ' + (i + 1) + ' vì dữ liệu không hợp lệ');
        continue;
      }

      logInfo('Đang tạo slide ' + (i + 1) + '/' + slidesArray.length + ': ' + (slideDataItem.title || 'Không tiêu đề'));

      // Layout phù hợp
      var layout = (i === 0) ? 
                   SlidesApp.PredefinedLayout.TITLE : 
                   SlidesApp.PredefinedLayout.TITLE_AND_BODY;
      
      var slide = presentation.appendSlide(layout);

      // --- Áp dụng theme ---
      slide.getBackground().setSolidFill(lightBgColor);

      // Đặt tiêu đề
      var titlePlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.TITLE);
      if (titlePlaceholder) {
        var titleText = slideDataItem.title || '';
        titlePlaceholder.asShape().getText().setText(titleText);
        applyTextStyle(titlePlaceholder.asShape().getText(), { themeColor: themeColor, fontFamily: fontFamily }, 'title');
      }

      // Đặt nội dung
      if (i === 0) {
        // Slide bìa (Subtitle)
        var subtitlePlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.SUBTITLE);
        if (subtitlePlaceholder && slideDataItem.content) {
          var subtitleText = Array.isArray(slideDataItem.content) ? slideDataItem.content.join('\n') : slideDataItem.content;
          subtitlePlaceholder.asShape().getText().setText(subtitleText);
          applyTextStyle(subtitlePlaceholder.asShape().getText(), { fontFamily: fontFamily }, 'subtitle');
        }
      } else {
        // Slide nội dung (Body)
        var bodyPlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.BODY);
        if (bodyPlaceholder && slideDataItem.content) {
          var bodyText = bodyPlaceholder.asShape().getText();

          if (Array.isArray(slideDataItem.content)) {
            // Kiểm tra 6x6 rule (cảnh báo nếu vi phạm)
            if (slideDataItem.content.length > 6) {
              logWarn('Slide ' + (i+1) + ' có ' + slideDataItem.content.length + ' bullet points (vượt quá 6)');
            }
            var contentText = slideDataItem.content.join('\n');
            bodyText.setText(contentText);
            bodyText.getListStyle().applyListPreset(SlidesApp.ListPreset.DISC_CIRCLE_SQUARE);
          } else {
            bodyText.setText(slideDataItem.content);
          }
          applyTextStyle(bodyText, { fontFamily: fontFamily }, 'body');
        }
      }

      // Speaker Notes
      if (slideDataItem.notes) {
        var notesPage = slide.getNotesPage();
        var notesShape = notesPage.getSpeakerNotesShape();
        notesShape.getText().setText(slideDataItem.notes);
      }

      // --- Xử lý ảnh (chỉ thêm nếu có từ khóa hợp lệ) ---
      var imageQuery = slideDataItem.image_search_query || extractImageKeywords(slideDataItem);
      
      // Kiểm tra query hợp lệ: không undefined, không rỗng, không phải chuỗi "null"
      if (imageQuery && typeof imageQuery === 'string' && imageQuery.trim() !== '' && imageQuery.toLowerCase() !== 'null' && i !== 0) {
        try {
          var imageUrl = fetchImageUrl(imageQuery);
          if (imageUrl) {
            slide = convertSlideToTwoColumnsWithImage(presentation, slide, slideDataItem, imageUrl, { themeColor: themeColor, fontFamily: fontFamily });
          } else {
            logWarn('Không lấy được URL ảnh cho query: ' + imageQuery);
          }
        } catch (imgError) {
          logWarn('Lỗi khi chèn ảnh: ' + imgError.message);
        }
      } else {
        logInfo('Bỏ qua ảnh cho slide ' + (i+1) + ' (query: ' + JSON.stringify(imageQuery) + ')');
      }

      // --- Animation suggestion (chưa implement, chỉ log) ---
      if (slideDataItem.animation_suggestion) {
        logInfo('Animation gợi ý cho slide ' + (i+1) + ': ' + slideDataItem.animation_suggestion);
      }
    }

    // Xoá slide mặc định đầu tiên
    var defaultSlides = presentation.getSlides();
    if (defaultSlides.length > slidesArray.length && slidesArray.length > 0) {
      defaultSlides[0].remove();
    }

    var presentationUrl = presentation.getUrl();
    logInfo('Hoàn tất tạo ' + slidesArray.length + ' slides. URL: ' + presentationUrl);
    return presentationUrl;

  } catch (e) {
    logError('Lỗi trong createSlidesFromJson: ' + e.message);
    throw e;
  }
}

/**
 * Chuyển đổi slide hiện tại sang layout 2 cột và chèn ảnh, giữ nguyên vị trí.
 */
function convertSlideToTwoColumnsWithImage(presentation, oldSlide, slideData, imageUrl, theme) {
  var currentIndex = oldSlide.getIndex();
  var newSlide = presentation.insertSlide(currentIndex, SlidesApp.PredefinedLayout.TITLE_AND_TWO_COLUMNS);
  
  // Copy tiêu đề
  var oldTitle = oldSlide.getPlaceholder(SlidesApp.PlaceholderType.TITLE);
  var newTitle = newSlide.getPlaceholder(SlidesApp.PlaceholderType.TITLE);
  if (oldTitle && newTitle) {
    newTitle.asShape().getText().setText(oldTitle.asShape().getText().asString());
    applyTextStyle(newTitle.asShape().getText(), theme, 'title');
  }
  
  // Copy nội dung vào cột trái (body)
  var newBody = newSlide.getPlaceholder(SlidesApp.PlaceholderType.BODY);
  if (newBody && slideData.content) {
    var contentText = Array.isArray(slideData.content) ? slideData.content.join('\n') : slideData.content;
    newBody.asShape().getText().setText(contentText);
    newBody.asShape().getText().getListStyle().applyListPreset(SlidesApp.ListPreset.DISC_CIRCLE_SQUARE);
    applyTextStyle(newBody.asShape().getText(), theme, 'body');
  }
  
  // Đặt nền giống theme
  newSlide.getBackground().setSolidFill(lightenColor(theme.themeColor, 0.9));
  
  // Chèn ảnh vào cột phải (toạ độ thử nghiệm)
  newSlide.insertImage(imageUrl, 400, 150, 250, 200);
  
  oldSlide.remove();
  return newSlide;
}

/**
 * Lấy URL ảnh từ Unsplash.
 * @param {string} query - Từ khóa tìm kiếm (đã được kiểm tra hợp lệ trước khi gọi)
 * @returns {string|null} URL ảnh hoặc null nếu không lấy được.
 */
function fetchImageUrl(query) {
  if (!query || typeof query !== 'string' || query.trim() === '') {
    logWarn('fetchImageUrl: query không hợp lệ, bỏ qua.');
    return null;
  }
  
  var unsplashKey = getUnsplashKey();
  var searchQuery = encodeURIComponent(query.trim());
  logInfo('fetchImageUrl - query: "' + query + '", hasKey: ' + !!unsplashKey);
  
  if (unsplashKey) {
    var searchUrl = 'https://api.unsplash.com/photos/random?query=' + searchQuery + '&orientation=landscape&client_id=' + unsplashKey;
    try {
      var response = UrlFetchApp.fetch(searchUrl, { muteHttpExceptions: true });
      var statusCode = response.getResponseCode();
      if (statusCode === 200) {
        var data = JSON.parse(response.getContentText());
        if (data && data.urls && data.urls.regular) {
          logInfo('Unsplash API success, URL: ' + data.urls.regular);
          return data.urls.regular;
        } else {
          logWarn('Unsplash API trả về thiếu trường urls.regular');
        }
      } else {
        logWarn('Unsplash API lỗi (HTTP ' + statusCode + '): ' + response.getContentText());
      }
    } catch (e) {
      logWarn('Lỗi khi gọi Unsplash API: ' + e.message);
    }
  }
  
  // Fallback sang Unsplash Source
  var fallbackUrl = 'https://source.unsplash.com/featured/800x600/?' + searchQuery;
  logInfo('Sử dụng fallback URL: ' + fallbackUrl);
  return fallbackUrl;
}

/**
 * Áp dụng style văn bản theo theme.
 */
function applyTextStyle(textRange, theme, elementType) {
  var defaultFont = theme.fontFamily || DEFAULT_FONT_FAMILY;
  var primaryColor = theme.themeColor || DEFAULT_THEME_COLOR;
  var darkText = '#202124';

  textRange.getTextStyle().setFontFamily(defaultFont);

  if (elementType === 'title') {
    textRange.getTextStyle()
      .setBold(true)
      .setFontSize(32)
      .setForegroundColor(primaryColor);
  } else if (elementType === 'subtitle') {
    textRange.getTextStyle()
      .setFontSize(20)
      .setForegroundColor('#5f6368');
  } else {
    textRange.getTextStyle()
      .setFontSize(18)
      .setForegroundColor(darkText);
  }

  if (theme.fontSize) {
    textRange.getTextStyle().setFontSize(theme.fontSize);
  }
}

/**
 * Làm nhạt màu hex.
 * @param {string} hex - Mã màu dạng #RRGGBB
 * @param {number} percent - Mức độ pha trắng (0-1)
 * @returns {string} Màu mới dạng #RRGGBB
 */
function lightenColor(hex, percent) {
  var r = parseInt(hex.substring(1,3), 16);
  var g = parseInt(hex.substring(3,5), 16);
  var b = parseInt(hex.substring(5,7), 16);
  r = Math.min(255, Math.floor(r + (255 - r) * percent));
  g = Math.min(255, Math.floor(g + (255 - g) * percent));
  b = Math.min(255, Math.floor(b + (255 - b) * percent));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/**
 * Tự động trích xuất từ khóa ảnh từ nội dung slide.
 * @param {Object} slideData - Dữ liệu slide {title, content, notes}
 * @returns {string} Từ khóa tìm kiếm ảnh (chuỗi rỗng nếu không tìm thấy)
 */
function extractImageKeywords(slideData) {
  try {
    var keywords = [];
    if (slideData.title) {
      keywords.push(slideData.title.trim());
    }
    if (slideData.content) {
      var contentText = Array.isArray(slideData.content) ? slideData.content.join(' ') : slideData.content;
      var words = extractMeaningfulWords(contentText);
      keywords = keywords.concat(words.slice(0, 3));
    }
    if (keywords.length > 0) {
      // Loại bỏ trùng lặp và lấy tối đa 5 từ
      var uniqueKeywords = [...new Set(keywords)];
      return uniqueKeywords.slice(0, 5).join(' ');
    }
    return ''; // Trả về chuỗi rỗng nếu không có từ khóa
  } catch (e) {
    logWarn('Lỗi khi trích xuất từ khóa: ' + e.message);
    return ''; // Trả về chuỗi rỗng khi có lỗi
  }
}

/**
 * Trích xuất từ có nghĩa (loại bỏ stop words).
 * @param {string} text - Văn bản cần phân tích
 * @returns {Array} Mảng các từ khóa có ý nghĩa
 */
function extractMeaningfulWords(text) {
  var stopWords = ['là','có','được','của','cho','với','trong','đến','từ','và','hoặc','the','a','an','and','or','but','in','on','at','to','for','of','with','by','cái','một','những','để','khi','nếu','thì','lại','rất','đã','sẽ','cũng'];
  var words = text.toLowerCase()
    .replace(/[^\w\s\u00C0-\u024F\u1E00-\u1EFF]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.includes(w) && !/^\d+$/.test(w));
  var freq = {};
  words.forEach(w => freq[w] = (freq[w] || 0) + 1);
  return Object.keys(freq).sort((a,b) => freq[b] - freq[a]).slice(0, 10);
}