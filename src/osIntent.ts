import type { CopyPassOsIntent, CopyPassTransferMode } from "./types.js";

/**
 * Parse desktop CLI launch arguments (`--copypass`, `--copypass-move`, `--copypass-dest`)
 * sent by Windows Explorer context menus or macOS Finder Quick Actions.
 */
export function parseCopyPassCliArgs(argv: string[]): CopyPassOsIntent {
  let mode: CopyPassTransferMode = "copy";
  let destinationPath: string | undefined;
  const sourcePaths: string[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]?.trim();
    if (!arg) continue;

    if (arg === "--copypass-dest") {
      const next = argv[i + 1]?.trim();
      if (next && !next.startsWith("--")) {
        destinationPath = next;
        i += 1;
      }
      continue;
    }

    if (arg === "--copypass-move" || arg === "--copypass") {
      if (arg === "--copypass-move") mode = "move";
      while (i + 1 < argv.length) {
        const candidate = argv[i + 1]?.trim();
        if (!candidate || candidate.startsWith("--")) break;
        if (!seen.has(candidate)) {
          seen.add(candidate);
          sourcePaths.push(candidate);
        }
        i += 1;
      }
    }
  }

  return {
    mode,
    sourcePaths,
    ...(destinationPath ? { destinationPath } : {}),
  };
}

function escapeRegValue(raw: string): string {
  return raw.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

/**
 * Generate a HKCU `.reg` file registering Windows Explorer right-click actions
 * for files, folders, and folder backgrounds without requiring elevation.
 */
export function generateWindowsContextMenuReg(
  exePath = "%LOCALAPPDATA%\\SkillPass Space\\SkillPass Space.exe"
): string {
  const exe = escapeRegValue(exePath);
  return [
    "Windows Registry Editor Version 5.00",
    "",
    "; SkillPass Space - CopyPass Explorer Context Menu (HKCU)",
    '[HKEY_CURRENT_USER\\Software\\Classes\\*\\shell\\SkillPassCopyPass]',
    '@="Küldés CopyPass-be (SkillPass Space)"',
    `"Icon"="${exe}"`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\*\\shell\\SkillPassCopyPass\\command]',
    `@="\\"${exe}\\" --copypass \\"%1\\""`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\*\\shell\\SkillPassCopyPassMove]',
    '@="Áthelyezés CopyPass-szal (SkillPass Space)"',
    `"Icon"="${exe}"`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\*\\shell\\SkillPassCopyPassMove\\command]',
    `@="\\"${exe}\\" --copypass-move \\"%1\\""`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\Directory\\shell\\SkillPassCopyPass]',
    '@="Küldés CopyPass-be (SkillPass Space)"',
    `"Icon"="${exe}"`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\Directory\\shell\\SkillPassCopyPass\\command]',
    `@="\\"${exe}\\" --copypass \\"%1\\""`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\Directory\\Background\\shell\\SkillPassCopyPass]',
    '@="CopyPass célmappa beállítása (SkillPass Space)"',
    `"Icon"="${exe}"`,
    "",
    '[HKEY_CURRENT_USER\\Software\\Classes\\Directory\\Background\\shell\\SkillPassCopyPass\\command]',
    `@="\\"${exe}\\" --copypass-dest \\"%V\\""`,
    "",
  ].join("\n");
}

/**
 * Generate a macOS Finder Quick Action (`Automator` / `Run Shell Script`) snippet
 * passing selected Finder files/folders directly to CopyPass.
 */
export function generateMacQuickActionScript(appName = "SkillPass Space"): string {
  const safeApp = appName.replace(/"/g, '\\"');
  return [
    "#!/usr/bin/env bash",
    "set -euo pipefail",
    'if [ "$#" -eq 0 ]; then exit 0; fi',
    `open -a "${safeApp}" --args --copypass "$@"`,
    "",
  ].join("\n");
}
