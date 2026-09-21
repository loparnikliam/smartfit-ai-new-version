import React, { useRef, useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Find the nearest ancestor element that actually scrolls vertically.
 * On this app the real scroll container is the AnimatedRoutes motion.div
 * (overflowY: 'auto' in App.jsx), not window — so window.scrollY is always 0.
 */
function getScrollParent(node) {
  let el = node?.parentElement;
  while (el) {
    const style = window.getComputedStyle(el);
    if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

/**
 * Wrap a page's root div with this to get pull-to-refresh.
 * Shows a persistent spinner at the top while refetching.
 * Pass `queryKeys` (array of query-key arrays) to scope the refresh to this
 * page's own data instead of invalidating the entire cache.
 */
export default function PullToRefresh({ children, className = '', queryKeys }) {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const touchStartY = useRef(null);
  const scrollParentRef = useRef(null);

  const isAtTop = () => {
    const el = scrollParentRef.current;
    return !el || el.scrollTop <= 0;
  };

  const onTouchStart = useCallback((e) => {
    if (!scrollParentRef.current) {
      scrollParentRef.current = getScrollParent(e.currentTarget);
    }
    if (isAtTop()) touchStartY.current = e.touches[0].clientY;
  }, []);

  const onTouchEnd = useCallback(async (e) => {
    if (touchStartY.current === null) return;
    const diff = e.changedTouches[0].clientY - touchStartY.current;
    touchStartY.current = null;
    if (diff > 72 && isAtTop()) {
      setRefreshing(true);
      if (queryKeys && queryKeys.length) {
        await Promise.all(
          queryKeys.map((key) => queryClient.invalidateQueries({ queryKey: key }))
        );
      } else {
        await queryClient.invalidateQueries();
      }
      setRefreshing(false);
    }
  }, [queryClient, queryKeys]);

  return (
    <div className={className} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* Persistent spinner bar at the very top */}
      <div
        className="overflow-hidden transition-all duration-300"
        style={{ height: refreshing ? 36 : 0 }}
      >
        <div className="flex items-center justify-center gap-2 py-2">
          <div className="w-4 h-4 border-2 border-muted border-t-foreground rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground font-medium">Refreshing...</span>
        </div>
      </div>
      {children}
    </div>
  );
}