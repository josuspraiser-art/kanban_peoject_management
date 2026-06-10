/**
 * Security middleware to protect against script injection and cross-site scripting (XSS) inputs.
 * Recursively scans the request payload.
 */

const containsScriptTags = (val) => {
  if (typeof val === 'string') {
    // 1. Matches dangerous HTML tags: script, iframe, object, embed, applet, meta, link, style
    const dangerousTags = /<\s*(script|iframe|object|embed|applet|meta|link|style)/i;
    
    // 2. Matches HTML inline event handlers inside HTML tags (e.g. <img src=x onerror=alert(1)>)
    const inlineEvents = /<\s*[^>]*\bon[a-zA-Z]+\s*=/i;
    
    // 3. Matches javascript: protocol URI schemes
    const javascriptProtocol = /\bjavascript\s*:/i;
    
    // 4. Matches explicit closing tags or stand-alone script structures
    const scriptStructure = /<\s*\/\s*(script|iframe|object|embed|applet|meta|link|style)\s*>/i;

    return dangerousTags.test(val) || inlineEvents.test(val) || javascriptProtocol.test(val) || scriptStructure.test(val);
  }
  
  if (typeof val === 'object' && val !== null) {
    for (const key in val) {
      if (Object.prototype.hasOwnProperty.call(val, key)) {
        if (containsScriptTags(val[key])) {
          return true;
        }
      }
    }
  }
  
  return false;
};

module.exports = (req, res, next) => {
  // Scan req.body, req.query, and req.params for script injection
  if (containsScriptTags(req.body) || containsScriptTags(req.query) || containsScriptTags(req.params)) {
    return res.status(400).json({ 
      error: 'Payload contains invalid or unsafe characters (HTML/script injection detected).' 
    });
  }
  next();
};
