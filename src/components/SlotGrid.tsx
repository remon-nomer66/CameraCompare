import type { GridMode } from '../config/layout';
import { ImageSlot, type SlotState } from './ImageSlot';

export type SlotGridProps = {
  gridMode: GridMode;
  slots: SlotState[];
  onSlotChange: (index: number, next: SlotState) => void;
};

export function SlotGrid({ gridMode, slots, onSlotChange }: SlotGridProps) {
  const slotCount = gridMode === 'pair' ? 2 : 4;
  const indices = Array.from({ length: slotCount }, (_, i) => i);
  return (
    <div className={gridMode === 'pair' ? 'slot-grid-pair' : 'slot-grid-quad'}>
      {indices.map((i) => (
        <ImageSlot
          key={i}
          index={i}
          state={
            slots[i] ?? {
              image: null,
              overlayLabel: '',
              bottomLabel: '',
              overlayColor: 'white',
            }
          }
          onChange={(next) => onSlotChange(i, next)}
        />
      ))}
    </div>
  );
}
