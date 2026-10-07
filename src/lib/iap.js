import { store, CdvPurchase, ProductType, Platform } from 'capacitor-plugin-cdv-purchase';
import { base44 } from '@/api/base44Client';

// Apple subscription Product IDs — must match App Store Connect exactly.
export const IAP_PRODUCT_IDS = {
  monthly: 'com.smartfitai.premium.monthly',
  yearly: 'com.smartfitai.premium.yearly',
};

let initPromise = null;
// Single in-flight purchase (the paywall only ever starts one at a time).
let pendingPurchase = null;

function settle(resolve, reject) {
  if (!pendingPurchase) return;
  pendingPurchase = null;
  resolve ? resolve({ success: true }) : reject;
}

async function ensureInit() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    store.register(
      Object.values(IAP_PRODUCT_IDS).map((id) => ({
        id,
        type: ProductType.PAID_SUBSCRIPTION,
        platform: Platform.APPLE_APPSTORE,
      }))
    );

    // The plugin calls this validator with the device receipt. We forward it to
    // our hardened server-side check (verifyAppleReceipt), which validates with
    // Apple and sets the Entitlement record. The plugin only finishes the
    // transaction once we report success, so Apple never keeps prompting.
    store.validator = (body, callback) => {
      const tx = body && body.transaction;
      // StoreKit 2 (Capacitor) -> signed JWS; StoreKit 1 -> base64 appStoreReceipt.
      const receiptData =
        tx && tx.type === 'apple-sk2'
          ? tx.jwsRepresentation
          : (tx && tx.appStoreReceipt) || '';
      base44.functions
        .invoke('verifyAppleReceipt', { receiptData })
        .then((resp) => {
          if (resp.data && resp.data.success) {
            callback({
              ok: true,
              data: {
                id: (tx && tx.id) || 'unknown',
                latest_receipt: true,
                transaction: { type: tx && tx.type },
              },
            });
          } else {
            callback({
              ok: false,
              code: CdvPurchase.ErrorCode.VERIFICATION_FAILED,
              message: (resp.data && resp.data.error) || 'Receipt verification failed',
            });
          }
        })
        .catch((err) => {
          callback({
            ok: false,
            code: CdvPurchase.ErrorCode.COMMUNICATION,
            message: err.message || 'Could not reach validation server',
          });
        });
    };

    // Apple approved the purchase -> trigger our server-side validation.
    store.when().approved((transaction) => {
      transaction.verify();
    });
    // Server validated -> finish the transaction and resolve the UI promise.
    store.when().verified((receipt) => {
      receipt.finish();
      if (pendingPurchase) settle(pendingPurchase.resolve, null);
    });
    // Server rejected the receipt -> reject the UI promise with the reason.
    store.when().unverified(({ payload }) => {
      if (pendingPurchase) {
        const msg = (payload && payload.message) || 'Receipt verification failed';
        settle(null, pendingPurchase.reject(new Error(msg)));
      }
    });

    await store.initialize([{ platform: Platform.APPLE_APPSTORE }]);
  })();
  return initPromise;
}

/**
 * Opens the native Apple StoreKit purchase sheet for the given product ID.
 * Resolves with { success: true } only after verifyAppleReceipt validates the
 * receipt and sets the Entitlement server-side.
 * Rejects with Error('cancelled') if the user cancels, or an Error with a
 * message on failure.
 */
export async function purchaseSubscription(productId) {
  await ensureInit();
  const product = store.get(productId);
  if (!product) {
    throw new Error(
      'Subscriptions are only available in the iOS app from the App Store.'
    );
  }
  const offer = product.getOffer();
  if (!offer) throw new Error('No purchase offer available for this product.');
  return new Promise((resolve, reject) => {
    pendingPurchase = { resolve, reject };
    offer
      .order()
      .cancelled(() => {
        if (pendingPurchase) settle(null, pendingPurchase.reject(new Error('cancelled')));
      })
      .failed((err) => {
        if (pendingPurchase)
          settle(null, pendingPurchase.reject(new Error((err && err.message) || 'Purchase failed')));
      });
  });
}

export async function restorePurchases() {
  await ensureInit();
  return store.restorePurchases();
}