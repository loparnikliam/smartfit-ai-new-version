import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

// Renders an image from either a public http(s) URL or a private file_uri.
// Private (UploadPrivateFile) URIs are minted a short-lived signed URL on load;
// legacy public URLs and AI-generated URLs pass through unchanged. Use this
// for any user-uploaded photo stored in private storage so the underlying file
// is never exposed via a permanent, world-readable URL.
export default function PrivateImage({ src, alt = '', className, onClick, ...rest }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    if (!src) { setUrl(null); return; }
    // Public http(s) URL (legacy photo or AI-generated image) — render directly.
    if (/^https?:\/\//.test(src)) { setUrl(src); return; }
    // Private file_uri — mint a short-lived signed URL for display.
    setUrl(null);
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: src, expires_in: 3600 })
      .then((res) => { if (!cancelled) setUrl(res?.signed_url || null); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [src]);

  if (failed || !url) return <div className={className} aria-label={alt} />;
  return <img src={url} alt={alt} className={className} onClick={onClick} {...rest} />;
}