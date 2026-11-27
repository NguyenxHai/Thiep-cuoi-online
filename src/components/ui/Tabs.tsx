'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  content?: ReactNode;
}

interface TabsContextValue {
  baseId: string;
  activeId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (tabId: string) => void;
  ariaLabel?: string;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
  children?: ReactNode;
}

/**
 * Thanh chuyển mục dạng viên thuốc chuẩn ARIA tablist, hỗ trợ phím mũi tên, Home/End
 * và tự cuộn mục đang chọn vào tầm nhìn trên màn hình điện thoại.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  ariaLabel = 'Điều hướng thẻ mục',
  className = '',
  listClassName = '',
  panelClassName = '',
  children,
}: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const firstEnabledId = useMemo(
    () => items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? '',
    [items],
  );

  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? firstEnabledId,
  );

  const isControlled = value !== undefined;
  const activeId = isControlled ? value : internalValue;

  useEffect(() => {
    const activeButton = tabRefs.current[activeId];
    if (activeButton && typeof activeButton.scrollIntoView === 'function') {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeId]);

  function selectTab(nextId: string) {
    if (!isControlled) {
      setInternalValue(nextId);
    }
    onChange?.(nextId);
  }

  function focusAndSelect(item: TabItem) {
    selectTab(item.id);
    requestAnimationFrame(() => {
      tabRefs.current[item.id]?.focus();
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) {
      return;
    }

    const posInEnabled = enabledIndices.indexOf(currentIndex);
    let targetIndex: number | undefined;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const nextPos = posInEnabled === -1 ? 0 : (posInEnabled + 1) % enabledIndices.length;
      targetIndex = enabledIndices[nextPos];
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prevPos =
        posInEnabled === -1
          ? enabledIndices.length - 1
          : (posInEnabled - 1 + enabledIndices.length) % enabledIndices.length;
      targetIndex = enabledIndices[prevPos];
    } else if (event.key === 'Home') {
      event.preventDefault();
      targetIndex = enabledIndices[0];
    } else if (event.key === 'End') {
      event.preventDefault();
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex === undefined) {
      return;
    }

    const targetItem = items[targetIndex];
    if (targetItem) {
      focusAndSelect(targetItem);
    }
  }

  const activeItem = items.find((item) => item.id === activeId);
  const contextValue = useMemo<TabsContextValue>(
    () => ({ baseId, activeId }),
    [baseId, activeId],
  );

  return (
    <TabsContext.Provider value={contextValue}>
      <div className={className}>
        <div
          role="tablist"
          aria-label={ariaLabel}
          className={`flex flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-site-line bg-site-surface-soft p-1 ${listClassName}`.trim()}
        >
          {items.map((item, index) => {
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[item.id] = node;
                }}
                id={`${baseId}-tab-${item.id}`}
                type="button"
                role="tab"
                disabled={item.disabled}
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${item.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  if (!item.disabled) {
                    selectTab(item.id);
                  }
                }}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${
                  item.disabled ? 'cursor-not-allowed opacity-50' : ''
                } ${
                  isSelected
                    ? 'bg-site-accent text-site-on-accent'
                    : 'text-site-ink hover:bg-site-surface/70'
                }`.trim()}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                      isSelected
                        ? 'bg-white/20 text-site-on-accent'
                        : 'bg-site-surface text-site-muted'
                    }`.trim()}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeItem && activeItem.content !== undefined && (
          <div
            id={`${baseId}-panel-${activeItem.id}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${activeItem.id}`}
            tabIndex={0}
            className={`mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${panelClassName}`.trim()}
          >
            {activeItem.content}
          </div>
        )}

        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabPanelProps {
  id: string;
  className?: string;
  keepMounted?: boolean;
  children: ReactNode;
}

/**
 * Khung nội dung gắn tự động với thẻ tab tương ứng qua thuộc tính aria-labelledby.
 */
export function TabPanel({
  id,
  className = '',
  keepMounted = false,
  children,
}: TabPanelProps) {
  const ctx = useContext(TabsContext);
  const isActive = ctx ? ctx.activeId === id : false;

  if (!isActive && !keepMounted) {
    return null;
  }

  return (
    <div
      id={ctx ? `${ctx.baseId}-panel-${id}` : undefined}
      role="tabpanel"
      aria-labelledby={ctx ? `${ctx.baseId}-tab-${id}` : undefined}
      hidden={!isActive}
      tabIndex={0}
      className={`mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${className}`.trim()}
    >
      {children}
    </div>
  );
}
