export interface CopyPassModulePreset {
  id: string;
  labelHu: string;
  labelEn: string;
  mode: "copy" | "move";
  verifyAfterCopy: boolean;
  conflictPolicy: "overwrite" | "overwrite_newer" | "skip" | "rename";
  skipHiddenSystem: boolean;
}

export const COPYPASS_MANIFEST = {
  id: "app-copypass",
  passName: "CopyPass",
  version: "2.9.2",
  centralHubUrl: "https://github.com/superskiller/skillpass-space",
  permissions: ["vfs:read", "vfs:write", "transfer:run", "vault:catalog"],
  supportsPopout: true,
  supportsOsIntent: true,
  acceptedMimeTypes: ["*/*"],
  intentActions: ["copy", "move"],
} as const;

export const COPYPASS_DEFAULT_PRESETS: CopyPassModulePreset[] = [
  {
    id: "verified-backup",
    labelHu: "Hitelesített másolás (BLAKE3)",
    labelEn: "Verified Copy (BLAKE3)",
    mode: "copy",
    verifyAfterCopy: true,
    conflictPolicy: "overwrite_newer",
    skipHiddenSystem: true,
  },
  {
    id: "safe-move",
    labelHu: "Biztonságos áthelyezés",
    labelEn: "Safe Verified Move",
    mode: "move",
    verifyAfterCopy: true,
    conflictPolicy: "skip",
    skipHiddenSystem: true,
  },
];
