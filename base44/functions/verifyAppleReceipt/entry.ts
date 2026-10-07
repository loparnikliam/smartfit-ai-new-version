import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';

// Apple subscription product IDs configured in App Store Connect.
const ALLOWED_PRODUCT_IDS = ['com.smartfitai.premium.monthly', 'com.smartfitai.premium.yearly'];
const TRIAL_DAYS = 7;

// Validates an Apple in-app purchase receipt against Apple's verifyReceipt
// endpoint. Hardens against replay, foreign-app, and sandbox receipts:
//  - verifies bundle_id matches THIS app
//  - verifies the latest transaction's product_id is an allowed subscription
//  - binds the original_transaction_id to the calling user (rejects reuse by
//    a different account)
//  - gates the sandbox fallback behind the APPLE_ALLOW_SANDBOX secret
//  - derives trial vs premium from the receipt's is_trial_period, NOT the
//    client request body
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
    if (!sharedSecret) {
      return Response.json({ error: 'Server not configured for receipt validation' }, { status: 500 });
    }

    const expectedBundleId = secrets.get('APPLE_BUNDLE_ID');
    if (!expectedBundleId) {
      return Response.json({ error: 'Server not configured: missing bundle id' }, { status: 500 });
    }

    const allowSandbox = (secrets.get('APPLE_ALLOW_SANDBOX') || '').toLowerCase() === 'true';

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

    // 21007 = receipt belongs to sandbox. Only retry against the sandbox URL
    // when explicitly allowed (testing). In production this is rejected.
    if (result.status === 21007) {
      if (!allowSandbox) {
        return Response.json({ error: 'Sandbox receipts are not accepted in production', appleStatus: 21007 }, { status: 400 });
      }
      result = await verifyWithApple('https://sandbox.itunes.apple.com/verifyReceipt');
    }

    if (result.status !== 0) {
      return Response.json({ error: 'Receipt validation failed', appleStatus: result.status }, { status: 400 });
    }

    // Verify the receipt belongs to THIS app.
    if (result.bundle_id !== expectedBundleId) {
      return Response.json({ error: 'Receipt does not belong to this app', bundle_id: result.bundle_id }, { status: 400 });
    }

    const latestReceiptInfo = result.latest_receipt_info || [];
    if (latestReceiptInfo.length === 0) {
      return Response.json({ error: 'No active subscription found in receipt' }, { status: 400 });
    }

    // Find the most recent transaction by expires_date_ms.
    let latest = latestReceiptInfo[0];
    let latestMs = parseInt(latest.expires_date_ms || '0', 10);
    for (const info of latestReceiptInfo) {
      const ms = parseInt(info.expires_date_ms || '0', 10);
      if (ms > latestMs) { latest = info; latestMs = ms; }
    }

    // Verify the product is one of our subscriptions.
    if (!ALLOWED_PRODUCT_IDS.includes(latest.product_id)) {
      return Response.json({ error: 'Unknown product id', product_id: latest.product_id }, { status: 400 });
    }

    // Reject expired subscriptions.
    if (latestMs > 0 && latestMs < Date.now()) {
      return Response.json({ error: 'Subscription has expired' }, { status: 400 });
    }

    const originalTransactionId = latest.original_transaction_id;
    const isTrial = String(latest.is_trial_period) === 'true';

    // Bind the transaction to this user. Reject if already bound to someone else.
    const existing = await base44.asServiceRole.entities.Entitlement.filter({
      apple_original_transaction_id: originalTransactionId,
    });
    if (existing && existing.length > 0) {
      const bound = existing[0];
      if (bound.user_id !== user.id) {
        return Response.json({ error: 'Receipt already associated with another account' }, { status: 403 });
      }
    }

    // Upsert the authoritative Entitlement record.
    const userEnts = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id });
    const subscription = isTrial ? 'trial' : 'premium';
    const expiresDate = latestMs > 0 ? new Date(latestMs).toISOString() : null;
    const updateData = {
      subscription,
      user_email: user.email,
      apple_original_transaction_id: originalTransactionId,
      subscription_expires_date: expiresDate,
    };
    if (isTrial) {
      // Only set trial_start_date on the first trial grant.
      if (!userEnts[0]?.trial_start_date) {
        updateData.trial_start_date = new Date().toISOString().slice(0, 10);
        updateData.trial_reminder_sent = false;
      }
    }

    if (userEnts && userEnts.length > 0) {
      await base44.asServiceRole.entities.Entitlement.update(userEnts[0].id, updateData);
    } else {
      await base44.asServiceRole.entities.Entitlement.create({
        user_id: user.id,
        user_email: user.email,
        ...updateData,
      });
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
    return Response.json({ error: error.message }, { status: 500 });
  }
}