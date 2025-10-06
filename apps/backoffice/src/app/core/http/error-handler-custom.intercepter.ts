export default function ErrorHandlerCustom(err: any) {
  let error: any;
  let message = '';

  try {
    // If err is a function, execute it to get the actual error
    if (typeof err === 'function') {
      err = err();
    }

    // If err looks like an HttpErrorResponse (has "error" field)
    // and err.error is an object, unwrap it; otherwise, keep original
    if (err && typeof err === 'object' && 'error' in err) {
      err = typeof err.error === 'object' ? err.error : err;
    }

    // If err is an object with error information
    if (err && typeof err === 'object') {
      // Extract "error" code if available
      error = err.error || '';

      // Prefer "msg" (API-specific), fallback to "message"
      message = err.msg || err.message || '';
    }

    // If err is a plain string, use it directly as the message
    if (typeof err === 'string') {
      message = err;
    }
  } catch (e) {
    console.error('ErrorHandlerCustom catch:', e);
  }

  return { error, message };
}
