'use client';

import {
  getCompleteSortableOrder,
  SECTION_BLOCK_LABELS,
} from '@/components/admin/studio-constants';
import { Button } from '@/components/ui';
import {
  REQUIRED_SECTION_BLOCKS,
  type OptionalSectionBlock,
  type SectionBlockId,
} from '@/types/ai-template.types';

interface StudioSortableBlocksPanelProps {
  studioIdPrefix: string;
  optionalSections: readonly OptionalSectionBlock[];
  sectionOrder: readonly SectionBlockId[];
  draggedBlockId: SectionBlockId | null;
  setDraggedBlockId: (id: SectionBlockId | null) => void;
  dragOverBlockId: SectionBlockId | null;
  setDragOverBlockId: (id: SectionBlockId | null) => void;
  onToggleOptionalBlock: (blockId: OptionalSectionBlock) => void;
  onMoveSortableBlock: (blockId: SectionBlockId, direction: -1 | 1) => void;
  onDropSortableBlock: (sourceBlockId: SectionBlockId, targetBlockId: SectionBlockId) => void;
}

/**
 * Bảng bật/tắt công tắc và kéo thả sắp xếp thứ tự hiển thị từng khối nội dung trên thiệp.
 */
export function StudioSortableBlocksPanel({
  studioIdPrefix,
  optionalSections,
  sectionOrder,
  draggedBlockId,
  setDraggedBlockId,
  dragOverBlockId,
  setDragOverBlockId,
  onToggleOptionalBlock,
  onMoveSortableBlock,
  onDropSortableBlock,
}: StudioSortableBlocksPanelProps) {
  const allSortableRows = getCompleteSortableOrder(sectionOrder);

  return (
    <div className="space-y-3 border-t border-site-line pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-site-ink">
          Bật / Tắt &amp; Kéo thả thứ tự các khối nội dung
        </p>
        <span className="text-xs text-site-muted">
          Kéo từng hàng để đổi vị trí; các khối bắt buộc được khóa công tắc
        </span>
      </div>

      <div className="flex flex-wrap gap-4">
        {(['envelope', 'music'] as const).map((fixedId) => {
          const fixedCheckboxId = `${studioIdPrefix}-fixed-${fixedId}`;
          return (
            <label
              key={fixedId}
              htmlFor={fixedCheckboxId}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-site-line bg-site-surface-soft px-3 py-2 text-xs font-medium text-site-ink"
            >
              <input
                id={fixedCheckboxId}
                type="checkbox"
                checked={optionalSections.includes(fixedId)}
                onChange={() => onToggleOptionalBlock(fixedId)}
                className="h-4 w-4 accent-site-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2"
              />
              <span>{SECTION_BLOCK_LABELS[fixedId]}</span>
            </label>
          );
        })}
      </div>

      <div className="space-y-1.5">
        {allSortableRows.map((blockId, index) => {
          const isRequired = (REQUIRED_SECTION_BLOCKS as readonly string[]).includes(blockId);
          const isEnabled =
            isRequired || optionalSections.includes(blockId as OptionalSectionBlock);
          const isDropTarget = dragOverBlockId === blockId && draggedBlockId !== blockId;
          const rowCheckboxId = `${studioIdPrefix}-block-${blockId}`;

          return (
            <div
              key={blockId}
              draggable
              onDragStart={(e) => {
                setDraggedBlockId(blockId);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', blockId);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverBlockId !== blockId) {
                  setDragOverBlockId(blockId);
                }
              }}
              onDragLeave={() => {
                if (dragOverBlockId === blockId) {
                  setDragOverBlockId(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                const sourceId =
                  draggedBlockId || (e.dataTransfer.getData('text/plain') as SectionBlockId);
                if (sourceId) {
                  onDropSortableBlock(sourceId, blockId);
                }
                setDraggedBlockId(null);
                setDragOverBlockId(null);
              }}
              onDragEnd={() => {
                setDraggedBlockId(null);
                setDragOverBlockId(null);
              }}
              className={`flex cursor-grab items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition active:cursor-grabbing ${
                isDropTarget
                  ? 'border-site-accent bg-site-accent-soft/45'
                  : draggedBlockId === blockId
                    ? 'border-dashed border-site-line-strong bg-site-surface-soft opacity-60'
                    : 'border-site-line bg-site-surface'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="rounded-md bg-site-surface-soft px-2 py-0.5 text-xs font-semibold text-site-muted">
                  Kéo
                </span>
                <label
                  htmlFor={rowCheckboxId}
                  className="flex cursor-pointer items-center gap-2 font-medium text-site-ink"
                >
                  <input
                    id={rowCheckboxId}
                    type="checkbox"
                    checked={isEnabled}
                    disabled={isRequired}
                    onChange={() =>
                      !isRequired && onToggleOptionalBlock(blockId as OptionalSectionBlock)
                    }
                    className="h-4 w-4 accent-site-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <span className={!isEnabled ? 'opacity-50' : ''}>
                    {SECTION_BLOCK_LABELS[blockId]}
                    {isRequired ? ' (Bắt buộc — luôn hiển thị)' : ''}
                  </span>
                </label>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={index === 0}
                  onClick={() => onMoveSortableBlock(blockId, -1)}
                  className="min-h-8 rounded-lg border border-site-line-strong px-2.5 py-1 text-xs"
                >
                  Lên
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={index === allSortableRows.length - 1}
                  onClick={() => onMoveSortableBlock(blockId, 1)}
                  className="min-h-8 rounded-lg border border-site-line-strong px-2.5 py-1 text-xs"
                >
                  Xuống
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
