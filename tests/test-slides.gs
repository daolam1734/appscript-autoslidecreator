/**
 * Auto‑Slide Creator – test-slides.gs
 * Kiểm thử tạo Google Slides từ JSON mẫu.
 */

/**
 * Test tạo slides từ JSON mẫu.
 * Chạy hàm này trực tiếp trong Google Apps Script Editor.
 */
function testCreateSlides() {
  // Sử dụng dữ liệu mẫu trực tiếp để tránh lỗi parse
  var slideData = {
    "title": "Test Presentation",
    "slides": [
      {
        "title": "Welcome",
        "content": ["This is a test presentation", "Created by Auto‑Slide Creator"],
        "notes": "Title slide",
        "image_prompt": "Professional welcome slide background"
      },
      {
        "title": "Overview",
        "content": ["Point 1: Introduction", "Point 2: Features", "Point 3: Conclusion"],
        "notes": "Overview of the presentation",
        "image_prompt": "Overview diagram with three sections"
      }
    ]
  };

  Logger.log('slideData: ' + JSON.stringify(slideData));

  if (!slideData) {
    Logger.log('LỖI: slideData null');
    return;
  }

  Logger.log('Tiêu đề: ' + slideData.title);
  Logger.log('Số slides: ' + slideData.slides.length);

  try {
    var url = createSlidesFromJson(slideData, {});
    Logger.log('=== TẠO SLIDES THÀNH CÔNG ===');
    Logger.log('URL: ' + url);
  } catch (e) {
    Logger.log('=== LỖI TẠO SLIDES ===');
    Logger.log(e.message);
  }
}

/**
 * Test parse JSON.
 */
function testParseJson() {
  var testCases = [
    // JSON hợp lệ
    '{"title": "Test", "slides": [{"title": "Slide 1", "content": ["A", "B"]}]}',
    // JSON trong code block
    '```json\n{"title": "Test", "slides": [{"title": "Slide 1", "content": ["A"]}]}\n```',
    // JSON thiếu slides
    '{"title": "Test"}',
    // Không phải JSON
    'Hello World'
  ];

  for (var i = 0; i < testCases.length; i++) {
    Logger.log('--- Test case ' + (i + 1) + ' ---');
    var extracted = extractJsonFromText(testCases[i]);
    Logger.log('Extracted: ' + extracted);
    var parsed = parseSlideJson(extracted);
    Logger.log('Parsed: ' + (parsed ? 'OK (' + (parsed.slides ? parsed.slides.length : 0) + ' slides)' : 'NULL'));
  }
}

/**
 * Trả về JSON mẫu để test.
 */
function getSampleSlideJson() {
  return JSON.stringify({
    "title": "Test Presentation",
    "slides": [
      {
        "title": "Welcome",
        "content": ["This is a test presentation", "Created by Auto‑Slide Creator"],
        "notes": "Title slide",
        "image_prompt": "Professional welcome slide background"
      },
      {
        "title": "Overview",
        "content": ["Point 1: Introduction", "Point 2: Features", "Point 3: Conclusion"],
        "notes": "Overview of the presentation",
        "image_prompt": "Overview diagram with three sections"
      }
    ]
  });
}
