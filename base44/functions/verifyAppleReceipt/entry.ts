import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { secrets } from 'base44:runtime';

// Validates an Apple in-app purchase receipt against Apple's verifyReceipt
// endpoint. If valid and the subscription is active, unlocks premium (or
// trial) for the calling user's profile.
//
// Frontend calls this AFTER the native StoreKit plugin returns a transaction
// receipt — the user is never granted premium without a real Apple payment.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { receiptData, isTrial } = body;

    if (!receiptData) {
      return Response.json({ error: 'No receipt data provided' }, { status: 400 });
    }

    const sharedSecret = secrets.get('APPLE_SHARED_SECRET');
    if (!sharedSecret) {
      return Response.json({ error: 'Server not configured for receipt validation' }, { status: 500 });
    }

    // Apple's verifyReceipt: try production first. If status is 21007 the
    // receipt belongs to the sandbox — retry against the sandbox URL.
    const verifyWithApple = async (url) => {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          'receipt-data': receiptData,
          password: sharedSecret,
          'exclude-old-transactions': true,
        }),
      });
      return resp.json();
    };

    let result = await verifyWithApple('https://buy.itunes.apple.com/verifyReceipt');

    if (result.status === 21007) {
      result = await verifyWithApple('https://sandbox.itunes.apple.com/verifyReceipt');
    }

    // status 0 = valid receipt
    if (result.status !== 0) {
      return Response.json({
        error: 'Receipt validation failed',
        appleStatus: result.status,
      }, { status: 400 });
    }

    // Confirm the receipt contains an active auto-renewable subscription
    const latestReceiptInfo = result.latest_receipt_info || [];
    if (latestReceiptInfo.length === 0) {
      return Response.json({ error: 'No active subscription found in receipt' }, { status: 400 });
    }

    // Check the most recent transaction hasn't expired
    const latest = latestReceiptInfo[latestReceiptInfo.length - 1];
    const expiresMs = parseInt(latest.expires_date_ms || '0', 10);
    if (expiresMs > 0 && expiresMs < Date.now()) {
      return Response.json({ error: 'Subscription has expired' }, { status: 400 });
    }

    // RLS ensures only the calling user's own profile is returned
    const profiles = await base44.entities.UserProfile.list();
    if (!profiles || profiles.length === 0) {
      return Response.json({ error: 'No user profile found' }, { status: 404 });
    }

    const profile = profiles[0];
    const updateData = { subscription: isTrial ? 'trial' : 'premium' };
    if (isTrial) {
      updateData.trial_start_date = new Date().toISOString().slice(0, 10);
      updateData.trial_reminder_sent = false;
    }

    await base44.entities.UserProfile.update(profile.id, updateData);

    return Response.json({ success: true, subscription: updateData.subscription });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}