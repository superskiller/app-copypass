import type {
  CopyPassAutoFitStrategy,
  CopyPassCapacitySummary,
  CopyPassEvaluatedItem,
  CopyPassPlanItem,
} from "./types.js";

/** Format a non-negative byte count into human-readable units. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** idx;
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

/**
 * Evaluate which selected items fit inside the usable destination free space
 * ("green-fit" simulator), accounting for an optional safety reserve.
 */
export function computeCapacitySummary(
  items: CopyPassPlanItem[],
  destinationFreeBytes: number,
  reserveBytes = 0
): CopyPassCapacitySummary {
  const safeFree = Math.max(0, Number.isFinite(destinationFreeBytes) ? destinationFreeBytes : 0);
  const safeReserve = Math.max(0, Number.isFinite(reserveBytes) ? reserveBytes : 0);
  const usableFreeBytes = Math.max(0, safeFree - safeReserve);

  let selectedCount = 0;
  let selectedBytes = 0;
  let totalBytes = 0;
  let runningFitBytes = 0;
  let fitsAllSelected = true;

  const evaluated: CopyPassEvaluatedItem[] = items.map((item) => {
    const size = Math.max(0, Number.isFinite(item.sizeBytes) ? item.sizeBytes : 0);
    totalBytes += size;
    if (!item.selected) {
      return {
        ...item,
        sizeBytes: size,
        fitState: "unselected",
        cumulativeBytes: runningFitBytes,
      };
    }

    selectedCount += 1;
    selectedBytes += size;
    const fits = runningFitBytes + size <= usableFreeBytes;
    if (fits) {
      runningFitBytes += size;
      return {
        ...item,
        sizeBytes: size,
        fitState: "fits",
        cumulativeBytes: runningFitBytes,
      };
    }

    fitsAllSelected = false;
    return {
      ...item,
      sizeBytes: size,
      fitState: "overflow",
      cumulativeBytes: selectedBytes,
    };
  });

  const remainingBytes = usableFreeBytes - selectedBytes;
  const usagePct =
    usableFreeBytes > 0
      ? Math.min(100, Math.round((selectedBytes / usableFreeBytes) * 100))
      : selectedBytes > 0
        ? 100
        : 0;

  return {
    selectedCount,
    selectedBytes,
    totalBytes,
    destinationFreeBytes: safeFree,
    reserveBytes: safeReserve,
    usableFreeBytes,
    remainingBytes,
    fitsAllSelected,
    usagePct,
    items: evaluated,
  };
}

/**
 * Automatically select the subset of items that fits inside usableFreeBytes
 * using the chosen strategy (`keep_order`, `smallest_first`, `largest_first`, `fit_all`).
 */
export function applyAutoFitSelection(
  items: CopyPassPlanItem[],
  destinationFreeBytes: number,
  strategy: CopyPassAutoFitStrategy,
  reserveBytes = 0
): CopyPassPlanItem[] {
  const usableFreeBytes = Math.max(
    0,
    (Number.isFinite(destinationFreeBytes) ? destinationFreeBytes : 0) -
      Math.max(0, Number.isFinite(reserveBytes) ? reserveBytes : 0)
  );

  if (strategy === "fit_all") {
    return items.map((it) => ({ ...it, selected: true }));
  }

  const indexed = items.map((item, idx) => ({ item, idx }));
  if (strategy === "smallest_first") {
    indexed.sort((a, b) => a.item.sizeBytes - b.item.sizeBytes || a.idx - b.idx);
  } else if (strategy === "largest_first") {
    indexed.sort((a, b) => b.item.sizeBytes - a.item.sizeBytes || a.idx - b.idx);
  }

  let used = 0;
  const selectedIds = new Set<string>();
  for (const { item } of indexed) {
    const size = Math.max(0, Number.isFinite(item.sizeBytes) ? item.sizeBytes : 0);
    if (used + size <= usableFreeBytes) {
      used += size;
      selectedIds.add(item.id);
    }
  }

  return items.map((item) => ({
    ...item,
    selected: selectedIds.has(item.id),
  }));
}
