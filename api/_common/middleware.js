const normalizeUrl = (url) => {
  return url.startsWith('http') ? url : `https://${url}`;
};

// If present, set a shorter timeout for API requests
const TIMEOUT = process.env.API_TIMEOUT_LIMIT ? parseInt(process.env.API_TIMEOUT_LIMIT, 10) : 60000;

const timeoutErrorMsg = 'You can re-trigger this request, by clicking "Retry"\n'
+ 'You can also increase the timeout limit with the `API_TIMEOUT_LIMIT` '
+ 'environment variable (in milliseconds) on your w3bch3ck server.';

// Wraps every API check: validates the URL, applies the timeout and returns JSON.
const commonMiddleware = (handler) => {
  const createTimeoutPromise = (timeoutMs) => new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Request timed-out after ${timeoutMs} ms`)), timeoutMs);
  });

  return async (request, response) => {
    const rawUrl = (request.query || {}).url;
    if (!rawUrl) {
      return response.status(500).json({ error: 'No URL specified' });
    }
    const url = normalizeUrl(rawUrl);

    try {
      // Race the handler against the timeout
      const handlerResponse = await Promise.race([
        handler(url, request),
        createTimeoutPromise(TIMEOUT),
      ]);

      if (handlerResponse.body && handlerResponse.statusCode) {
        response.status(handlerResponse.statusCode).json(handlerResponse.body);
      } else {
        response.status(200).json(
          typeof handlerResponse === 'object' ? handlerResponse : JSON.parse(handlerResponse)
        );
      }
    } catch (error) {
      // Checks that cannot run on this platform (e.g. headless browser on Android) are reported as skipped
      if (error.code === 'W3B_UNSUPPORTED' || /^Not available in the Android app/.test(error.message)) {
        return response.status(200).json({ skipped: error.message });
      }
      let errorCode = 500;
      if (error.message.includes('timed-out') || response.statusCode === 504) {
        errorCode = 408;
        error.message = `${error.message}\n\n${timeoutErrorMsg}`;
      }
      response.status(errorCode).json({ error: error.message });
    }
  };
};

module.exports = commonMiddleware;
