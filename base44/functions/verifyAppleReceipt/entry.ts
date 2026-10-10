import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { SignedDataVerifier, Environment } from 'npm:@apple/app-store-server-library@3.1.0';

// Apple subscription product IDs configured in App Store Connect.
const ALLOWED_PRODUCT_IDS = ['com.smartfitai.premium.monthly', 'com.smartfitai.premium.yearly'];
const TRIAL_DAYS = 7;

// Apple Root CA - G2 and G3 (DER, base64). App Store Server / StoreKit 2
// signing certificate chains root at one of these. Downloaded from
// https://www.apple.com/certificateauthority/AppleRootCA-G2.cer and -G3.cer.
const APPLE_ROOT_CA_G2_B64 =
  'MIIFkjCCA3qgAwIBAgIIAeDltYNno+AwDQYJKoZIhvcNAQEMBQAwZzEbMBkGA1UEAwwSQXBwbGUgUm9vdCBDQSAtIEcyMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcNMTQwNDMwMTgxMDA5WhcNMzkwNDMwMTgxMDA5WjBnMRswGQYDVQQDDBJBcHBsZSBSb290IENBIC0gRzIxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoCggIBANgREkhI2imKScUcx+xuM23+TfvgHN6sXuI2pyT5f1BrTM65MFQn5bPW7SXmMLYFN14UIhHF6Kob0vuy0gmVOKTvKkmMXT5xZgM4+xb1hYjkWpIMBDLyyED7Ul+f9sDx47pFoFDVEovy3d6RhiPw9bZyLgHaC/YuOQhfGaFjQQscp5TBhsRTL3b2CtcM0YM/GlMZ81fVJ3/8E7j4ko380yhDPLVoACVdJ2LT3VXdRCCQgzWTxb+4Gftr49wIQuavbfqeQMpOhYV4SbHXw8EwOTKrfl+q04tvny0aIWhwZ7Oj8ZhBbZF8+NfbqOdfIRqMM78xdLe40fTgIvS/cjTf94FNcX1RoeKz8NMoFnNvzcytN31O661A4T+B/fc9Cj6i8b0xlilZ3MIZgIxbdMYs0xBTJh0UT8TUgWY8h2czJxQI6bR3hDRSj4n4aJgXv8O7qhOTH11UL6jHfPsNFL4VPSQ08prcdUFmIrQB1guvkJ4M6mL4m1k8COKWNORj3rw31OsMiANDC1CvoDTdUE0V+1ok2Az6DGOeHwOx4e7hqkP0ZmUoNwIx7wHHHtHMn23KVDpA287PT0aLSmWaasZobNfMmRtHsHLDd4/E92GcdB/O/WuhwpyUgquUoue9G7q5cDmVF8Up8zlYNPXEpMZ7YLlmQ1A/bmH8DvmGqmAMQ0uVAgMBAAGjQjBAMB0GA1UdDgQWBBTEmRNsGAPCe8CjoA1/coB6HHcmjTAPBgNVHRMBAf8EBTADAQH/MA4GA1UdDwEB/wQEAwIBBjANBgkqhkiG9w0BAQwFAAOCAgEAUabz4vS4PZO/Lc4Pu1vhVRROTtHlznldgX/+tvCHM/jvlOV+3Gp5pxy+8JS3ptEwnMgNCnWefZKVfhidfsJxaXwU6s+DDuQUQp50DhDNqxq6EWGBeNjxtUVAeKuowM77fWM3aPbn+6/Gw0vsHzYmE1SGlHKy6gLti23kDKaQwFd1z4xCfVzmMX3zybKSaUYOiPjjLUKyOKimGY3xn83uamW8GrAlvacp/fQ+onVJv57byfenHmOZ4VxG/5IFjPoeIPmGlFYl5bRXOJ3riGQUIUkhOb9iZqmxospvPyFgxYnURTbImHy99v6ZSYA7LNKmp4gDBDEZt7Y6YUX6yfIjyGNzv1aJMbDZfGKnexWoiIqrOEDCzBL/FePwN983csvMmOa/orz6JopxVtfnJBtIRD6e/J/JzBrsQzwBvDR4yGn1xuZW7AYJNpDrFEobXsmII9oDMJELuDY++ee1KG++P+w8j2Ud5cAeh6Squpj9kuNsJnfdBrRkBof0Tta6SqoWqPQFZ2aWuuJVecMsXUmPgEkrihLHdoBR37q9ZV0+N0djMenl9MU/S60EinpxLK8JQzcPqOMyT/RFtm2XNuyE9QoB6he7hY1Ck3DDUOUUi78/w0EP3SIEIwiKum1xRKtzCTrJ+VKACd+66eYWyi4uTLLT3OUEVLLUNIAytbwPF+E=';
const APPLE_ROOT_CA_G3_B64 =
  'MIICQzCCAcmgAwIBAgIILcX8iNLFS5UwCgYIKoZIzj0EAwMwZzEbMBkGA1UEAwwSQXBwbGUgUm9vdCBDQSAtIEczMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcNMTQwNDMwMTgxOTA2WhcNMzkwNDMwMTgxOTA2WjBnMRswGQYDVQQDDBJBcHBsZSBSb290IENBIC0gRzMxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABJjpLz1AcqTtkyJygRMc3RCV8cWjTnHcFBbZDuWmBSp3ZHtfTjjTuxxEtX/1H7YyYl3J6YRbTzBPEVoA/VhYDKX1DyxNB0cTddqXl5dvMVztK517IDvYuVTZXpmkOlEKMaNCMEAwHQYDVR0OBBYEFLuw3qFYM4iapIqZ3r6966/ayySrMA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA2gAMGUCMQCD6cHEFl4aXTQY2e3v9GwOAEZLuN+yRhHFD/3meoyhpmvOwgPUnPWTxnS4at+qIxUCMG1mihDK1A3UT82NQz60imOlM27jbdoXt2QfyFMm+YhidDkLF1vLUagM6BgD56KyKA==';

function b64ToBytes(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function rootCertificates() {
  const dec = (b64) => (typeof Buffer !== 'undefined' ? Buffer.from(b64, 'base64') : b64ToBytes(b64));
  return [dec(APPLE_ROOT_CA_G2_B64), dec(APPLE_ROOT_CA_G3_B64)];
}

// A StoreKit 2 signed transaction is a compact JWS (header.payload.signature),
// starting with "eyJ" (base64url of a JSON header). Legacy app receipts are a
// single base64 blob with no dots.
function isStoreKit2JWS(s) {
  return typeof s === 'string' && s.startsWith('eyJ') && s.split('.').length === 3;
}

function b64urlDecode(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return atob(b64);
}

// Verifies a StoreKit 2 signed transaction (JWS) against Apple's certificate
// chain, anchored at Apple Root CA. Returns the decoded, verified transaction
// payload, or throws if the signature/chain/bundle/environment is invalid.
async function verifyStoreKit2JWS(jws, expectedBundleId, allowSandbox) {
  // Peek the environment from the (still-unverified) payload only to choose the
  // right verifier; the payload is NOT trusted until verifyAndDecodeTransaction
  // validates the signature + certificate chain below.
  const parts = jws.split('.');
  let peekEnv;
  try {
    const payload = JSON.parse(b64urlDecode(parts[1]));
    peekEnv = payload.environment;
  } catch {
    throw new Error('Malformed StoreKit 2 transaction');
  }

  const ENV_MAP = {
    Sandbox: Environment.SANDBOX,
    Production: Environment.PRODUCTION,
    Xcode: Environment.XCODE,
    LocalTesting: Environment.LOCAL_TESTING,
  };
  const verifierEnv = ENV_MAP[peekEnv];
  if (!verifierEnv) {
    throw new Error('Unknown transaction environment: ' + peekEnv);
  }

  // appAppleId is only used by verifyAndDecodeNotification, not by transaction
  // verification; pass 0 for Production to satisfy the constructor guard.
  const isProduction = verifierEnv === Environment.PRODUCTION;
  if (!isProduction && !allowSandbox) {
    const err = new Error('Sandbox receipts are not accepted in production');
    err.clientError = true;
    throw err;
  }
  const appAppleId = isProduction ? 0 : undefined;

  const verifier = new SignedDataVerifier(
    rootCertificates(),
    false, // offline: no OCSP — chain + signature is the trust anchor
    verifierEnv,
    expectedBundleId,
    appAppleId
  );
  try {
    // Throws VerificationException on any signature/chain/bundle/environment failure.
    return await verifier.verifyAndDecodeTransaction(jws);
  } catch (e) {
    const status = e && typeof e.status === 'number' ? e.status : null;
    const reason = status === 3 ? 'invalid app identifier'
      : status === 4 ? 'invalid environment'
      : status === 5 ? 'invalid certificate chain'
      : status === 6 ? 'invalid certificate'
      : 'signature verification failed';
    const err = new Error('StoreKit 2 transaction verification failed: ' + reason);
    err.clientError = true;
    throw err;
  }
}

// Legacy StoreKit 1 path: validate the base64 app receipt via Apple's
// verifyReceipt endpoint. Kept as a fallback for older builds.
async function verifyStoreKit1Receipt(receiptData, sharedSecret, expectedBundleId, allowSandbox) {
  const verifyWithApple = async (url) => {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        'receipt-data': receiptData,
        'password': sharedSecret,
        'exclude-old-transactions': true,
      }),
      signal: AbortSignal.timeout(15000),
    });
    return resp.json();
  };

  let result = await verifyWithApple('https://buy.itunes.apple.com/verifyReceipt');
  if (result.status === 21007) {
    if (!allowSandbox) {
      throw new Error('Sandbox receipts are not accepted in production');
    }
    result = await verifyWithApple('https://sandbox.itunes.apple.com/verifyReceipt');
  }
  if (result.status !== 0) {
    const err = new Error('Receipt validation failed');
    err.appleStatus = result.status;
    throw err;
  }
  if (result.bundle_id !== expectedBundleId) {
    const err = new Error('Receipt does not belong to this app');
    err.bundle_id = result.bundle_id;
    throw err;
  }
  const latestReceiptInfo = result.latest_receipt_info || [];
  if (latestReceiptInfo.length === 0) {
    throw new Error('No active subscription found in receipt');
  }
  let latest = latestReceiptInfo[0];
  let latestMs = parseInt(latest.expires_date_ms || '0', 10);
  for (const info of latestReceiptInfo) {
    const ms = parseInt(info.expires_date_ms || '0', 10);
    if (ms > latestMs) { latest = info; latestMs = ms; }
  }
  if (!ALLOWED_PRODUCT_IDS.includes(latest.product_id)) {
    const err = new Error('Unknown product id');
    err.product_id = latest.product_id;
    throw err;
  }
  if (latestMs > 0 && latestMs < Date.now()) {
    throw new Error('Subscription has expired');
  }
  return {
    originalTransactionId: latest.original_transaction_id,
    productId: latest.product_id,
    expiresDate: latestMs,
    isTrial: String(latest.is_trial_period) === 'true',
    revokedDate: null,
  };
}

// Validates an Apple in-app purchase receipt (StoreKit 2 JWS or legacy StoreKit
// 1 base64 receipt). Hardens against replay, foreign-app, sandbox-in-production
// and revoked transactions, then upserts the authoritative Entitlement record.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { receiptData } = body;
    if (!receiptData) {
      return Response.json({ error: 'No receipt data provided' }, { status: 400 });
    }

    const sharedSecret = secrets.get('APPLE_SHARED_SECRET');
    const expectedBundleId = secrets.get('APPLE_BUNDLE_ID');
    if (!expectedBundleId) {
      return Response.json({ error: 'Server not configured: missing bundle id' }, { status: 500 });
    }
    const allowSandbox = (secrets.get('APPLE_ALLOW_SANDBOX') || '').toLowerCase() === 'true';

    let tx;
    if (isStoreKit2JWS(receiptData)) {
      // StoreKit 2 signed transaction — verify with the official Apple library.
      const verified = await verifyStoreKit2JWS(receiptData, expectedBundleId, allowSandbox);
      if (!ALLOWED_PRODUCT_IDS.includes(verified.productId)) {
        return Response.json({ error: 'Unknown product id', product_id: verified.productId }, { status: 400 });
      }
      const expiresMs = typeof verified.expiresDate === 'number' ? verified.expiresDate : 0;
      if (expiresMs > 0 && expiresMs < Date.now()) {
        return Response.json({ error: 'Subscription has expired' }, { status: 400 });
      }
      if (verified.revocationDate) {
        return Response.json({ error: 'Transaction was revoked' }, { status: 400 });
      }
      // offerType 1 = introductory offer (free trial / pay-up-front intro).
      const isTrial = verified.offerType === 1;
      tx = {
        originalTransactionId: verified.originalTransactionId,
        productId: verified.productId,
        expiresDate: expiresMs,
        isTrial,
      };
    } else {
      // Legacy StoreKit 1 base64 app receipt.
      if (!sharedSecret) {
        return Response.json({ error: 'Server not configured for receipt validation' }, { status: 500 });
      }
      tx = await verifyStoreKit1Receipt(receiptData, sharedSecret, expectedBundleId, allowSandbox);
    }

    const originalTransactionId = tx.originalTransactionId;
    const isTrial = !!tx.isTrial;

    // Upsert the authoritative Entitlement record first, then reconcile to
    // enforce one-transaction-to-one-account binding. The earlier filter-then-
    // create was race-prone: concurrent requests all saw no existing binding and
    // each created its own premium entitlement from one purchase. Now we upsert,
    // then deterministically pick the rightful owner by binding time and revert
    // any concurrent losers, so a single purchase cannot unlock multiple accounts.
    const userEnts = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id });
    const subscription = isTrial ? 'trial' : 'premium';
    const expiresDate = tx.expiresDate > 0 ? new Date(tx.expiresDate).toISOString() : null;
    const updateData = {
      subscription,
      user_email: user.email,
      apple_original_transaction_id: originalTransactionId,
      subscription_expires_date: expiresDate,
    };
    if (isTrial && !userEnts[0]?.trial_start_date) {
      updateData.trial_start_date = new Date().toISOString().slice(0, 10);
      updateData.trial_reminder_sent = false;
    }

    let myEntitlement;
    if (userEnts && userEnts.length > 0) {
      myEntitlement = await base44.asServiceRole.entities.Entitlement.update(userEnts[0].id, updateData);
    } else {
      myEntitlement = await base44.asServiceRole.entities.Entitlement.create({
        user_id: user.id,
        user_email: user.email,
        ...updateData,
      });
    }

    // Reconcile the binding: the entitlement that bound this transaction earliest
    // (by updated_date, then id as a stable tiebreak) is the rightful owner. Any
    // other account that bound the same transaction (concurrent race losers) is
    // reverted to free. Both concurrent reconciliations pick the same winner, so
    // the state converges and only one account keeps premium per transaction.
    const bound = await base44.asServiceRole.entities.Entitlement.filter({
      apple_original_transaction_id: originalTransactionId,
    });
    if (bound && bound.length > 1) {
      const rank = (e) => new Date(e.updated_date || e.created_date).getTime();
      const sorted = [...bound].sort(
        (a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
      );
      const winner = sorted[0];
      const losers = sorted.slice(1);
      for (const loser of losers) {
        await base44.asServiceRole.entities.Entitlement.update(loser.id, {
          subscription: 'free',
          apple_original_transaction_id: null,
          subscription_expires_date: null,
        });
        const lp = await base44.asServiceRole.entities.UserProfile.filter({ created_by_id: loser.user_id });
        if (lp && lp.length > 0) {
          await base44.asServiceRole.entities.UserProfile.update(lp[0].id, { subscription: 'free' });
        }
      }
      if (winner.user_id !== user.id) {
        // We are a loser — our entitlement + profile were reverted above.
        return Response.json({ error: 'Receipt already associated with another account' }, { status: 403 });
      }
    }

    // Keep UserProfile.subscription in sync as a client-readable cache.
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ created_by_id: user.id });
    if (profiles && profiles.length > 0) {
      const profileUpdate = { subscription };
      if (isTrial && !profiles[0].trial_start_date) {
        profileUpdate.trial_start_date = updateData.trial_start_date;
        profileUpdate.trial_reminder_sent = false;
      }
      await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, profileUpdate);
    }

    return Response.json({ success: true, subscription });
  } catch (error) {
    return Response.json({ error: error.message }, { status: error.clientError ? 400 : 500 });
  }
}