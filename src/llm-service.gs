/**
 * Auto-Slide Creator – llm-service.gs
 * Gọi LLM API (UrlFetchApp), xử lý JSON trả về.
 */

/**
 * Gọi LLM API để sinh cấu trúc slide từ văn bản.
 * @param {string} inputText - Văn bản đầu vào.
 * @param {Object} options - Tuỳ chọn (maxSlides, customPrompt, provider).
 * @returns {Object} Đối tượng JSON mô tả cấu trúc slide.
 */
function callLLM(inputText, options) {
  var provider = (options && options.provider) || LLM_PROVIDER;
  var apiKey = getApiKey();

  if (provider === 'gemini') {
    return callGemini(inputText, apiKey, options);
  } else if (provider === 'openai') {
    return callOpenAI(inputText, apiKey, options);
  } else {
    throw new Error('Provider không hỗ trợ: ' + provider);
  }
}

/**
 * Gọi Gemini API (có hỗ trợ system_instruction riêng).
 */
function callGemini(inputText, apiKey, options) {
  var maxSlides = (options && options.maxSlides) || DEFAULT_MAX_SLIDES;
  var customPrompt = (options && options.customPrompt) || 'None';

  var systemInstruction = SYSTEM_PROMPT_TEMPLATE
    .replace('{{MAX_SLIDES}}', maxSlides)
    .replace('{{CUSTOM_PROMPT}}', customPrompt);

  var url = GEMINI_API_URL + '?key=' + apiKey;

  var payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }]
    },
    contents: [
      {
        parts: [{ text: "=== INPUT TEXT ===\n" + inputText }]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      response_mime_type: "application/json"
    }
  };

  var response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  var statusCode = response.getResponseCode();
  if (statusCode !== 200) {
    throw new Error('Gemini API lỗi (HTTP ' + statusCode + '): ' + response.getContentText());
  }

  var result = JSON.parse(response.getContentText());
  var text = result.candidates[0].content.parts[0].text;
  return extractJsonFromText(text);
}

/**
 * Gọi OpenAI API.
 */
function callOpenAI(inputText, apiKey, options) {
  var maxSlides = (options && options.maxSlides) || DEFAULT_MAX_SLIDES;
  var customPrompt = (options && options.customPrompt) || 'None';

  var systemInstruction = SYSTEM_PROMPT_TEMPLATE
    .replace('{{MAX_SLIDES}}', maxSlides)
    .replace('{{CUSTOM_PROMPT}}', customPrompt);

  var userMessage = "=== INPUT TEXT ===\n" + inputText;

  var payload = {
    model: OPENAI_MODEL,
    response_format: { type: "json_object" },
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.2
  };

  var response = UrlFetchApp.fetch(OPENAI_API_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + apiKey
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  var statusCode = response.getResponseCode();
  if (statusCode !== 200) {
    throw new Error('OpenAI API lỗi (HTTP ' + statusCode + '): ' + response.getContentText());
  }

  var result = JSON.parse(response.getContentText());
  var text = result.choices[0].message.content;
  return extractJsonFromText(text);
}

/**
 * Xử lý văn bản dài: nếu vượt quá giới hạn, gọi LLM tóm tắt trước.
 * @param {string} longText - Văn bản gốc.
 * @param {number} maxLength - Ngưỡng tối đa (mặc định 10000 ký tự).
 * @returns {string} Văn bản đã được rút gọn (tóm tắt nếu cần).
 */
function summarizeIfNeeded(longText, maxLength = 10000) {
  if (longText.length <= maxLength) return longText;

  logInfo('Văn bản dài (' + longText.length + ' ký tự), tiến hành tóm tắt...');
  
  // Prompt tóm tắt mạnh mẽ, bằng tiếng Anh để tương thích đa ngôn ngữ
  var prompt = `You are an expert document analyst and summarizer. Your task is to read the long text below and produce a concise, well-structured summary suitable for creating a professional presentation.

Requirements:
1. Retain the main ideas, key arguments, important data, and conclusions.
2. Remove minor details, lengthy examples, and repetitions.
3. Organize the information logically: introduction, main points, conclusion/recommendations.
4. Use clear, coherent language, matching the language of the original text.
5. The summary should be about 20-30% of the original length, but not exceed 3000 words.
6. If the text has sections or headings, keep them if necessary.
7. Ensure the summary can be used to create slides with clear key points.

Text to summarize:
"""
${longText}
"""

Write the summary.`;

  // Sử dụng Gemini để tóm tắt (có thể thay bằng provider khác nếu muốn)
  var apiKey = getApiKey();
  var url = GEMINI_API_URL + '?key=' + apiKey;
  var payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 4000 // Đủ dài cho tóm tắt
    }
  };
  
  var response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  
  if (response.getResponseCode() !== 200) {
    throw new Error('Không thể tóm tắt văn bản dài: ' + response.getContentText());
  }
  
  var result = JSON.parse(response.getContentText());
  var summary = result.candidates[0].content.parts[0].text;
  return summary;
}