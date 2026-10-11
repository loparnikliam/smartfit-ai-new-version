// The app's Base44 client is created with the default (non-intercepting) HTTP
// client, so functions.invoke REJECTS with a raw AxiosError on any non-2xx
// status — it does not resolve with resp.status === 403. That meant the gated
// backend functions (premium required / daily quota reached) escaped as an
// unhandled "Request failed with status code 403" instead of opening the paywall.

export function isStatus(err, status) {
  return err?.response?.status === status || err?.status === status;
}

// Invokes a premium/quota-gated backend function. On 403 the server has denied
// the call: report the block (usually open the paywall) and resolve to null so
// the caller can bail out cleanly. Any other error still propagates.
export async function invokeGated(base44, functionName, payload, onBlocked) {
  try {
    return await base44.functions.invoke(functionName, payload);
  } catch (err) {
    if (isStatus(err, 403)) {
      onBlocked?.();
      return null;
    }
    throw err;
  }
}