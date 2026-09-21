import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Single-select that renders as a Radix Select on desktop and a
 * vaul bottom-sheet (native action sheet) on mobile (<= 768px).
 * Props: value, onValueChange, options=[{value,label}], placeholder, triggerClassName
 */
export default function ActionSheetSelect({
  value,
  onValueChange,
  options = [],
  placeholder,
  triggerClassName,
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Desktop: native Radix Select (preserves existing web behavior)
  if (!isMobile) {
    return (
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className={triggerClassName}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(o => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  // Mobile: bottom-sheet action sheet
  const selectedLabel = options.find(o => o.value === value)?.label || placeholder || '';

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm',
            triggerClassName
          )}
        >
          <span className={cn('truncate', !value && 'text-muted-foreground')}>{selectedLabel}</span>
        </button>
      </DrawerTrigger>
      <DrawerContent className="max-h-[72vh]">
        <DrawerHeader className="pb-2">
          {placeholder && <DrawerTitle>{placeholder}</DrawerTitle>}
        </DrawerHeader>
        <div className="overflow-y-auto px-2 pb-[env(safe-area-inset-bottom)]">
          {options.map(o => (
            <button
              key={o.value}
              type="button"
              onClick={() => { onValueChange(o.value); setOpen(false); }}
              className={cn(
                'w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-left text-sm transition-colors',
                o.value === value ? 'bg-accent/10 font-semibold text-foreground' : 'hover:bg-muted'
              )}
            >
              <span className="truncate">{o.label}</span>
              {o.value === value && <Check className="h-4 w-4 flex-shrink-0 ml-2" />}
            </button>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}