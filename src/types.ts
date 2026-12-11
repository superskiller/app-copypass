export type CopyPassTransferMode = "copy" | "move";

export type CopyPassConflictPolicy = "overwrite" | "overwrite_newer" | "skip" | "rename";

export type CopyPassAutoFitStrategy =
  | "keep_order"
  | "smallest_first"
  | "largest_first"
  | "fit_all";

export interface CopyPassModulePreset {
  id: string;
  labelHu: string;
  labelEn: string;
  mode: CopyPassTransferMode;
  verifyAfterCopy: boolean;
  conflictPolicy: CopyPassConflictPolicy;
  skipHiddenSystem: boolean;
}

export interface CopyPassPlanItem {
  id: string;
  name: string;
  sourceUri: string;
  sizeBytes: number;
  isDir?: boolean;
  selected: boolean;
}

export type CopyPassFitState = "fits" | "overflow" | "unselected";

export interface CopyPassEvaluatedItem extends CopyPassPlanItem {
  fitState: CopyPassFitState;
  cumulativeBytes: number;
}

export interface CopyPassCapacitySummary {
  selectedCount: number;
  selectedBytes: number;
  totalBytes: number;
  destinationFreeBytes: number;
  reserveBytes: number;
  usableFreeBytes: number;
  remainingBytes: number;
  fitsAllSelected: boolean;
  usagePct: number;
  items: CopyPassEvaluatedItem[];
}

export interface CopyPassOsIntent {
  mode: CopyPassTransferMode;
  sourcePaths: string[];
  destinationPath?: string;
}
