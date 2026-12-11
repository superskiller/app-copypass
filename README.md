# `@skillpass/app-copypass` — Dual-Mode Smart Copy/Move Module

> **Central Hub & Full App Downloads:** [github.com/superskiller/skillpass-space](https://github.com/superskiller/skillpass-space)

**CopyPass** is the reference Dual-Mode module in the SkillPass Space ecosystem:
- **Embedded Mode:** Runs natively inside the **SkillPass Space** shell (`Ctrl/Cmd+Shift+V` / F5 / F6 / Finder & Explorer context menu / Android Share intent).
- **Standalone / Library Mode:** Exported reusable **Green-Fit Capacity Planner** (`computeCapacitySummary`, `applyAutoFitSelection`), CLI intent parser (`parseCopyPassCliArgs`), and OS right-click generators (`generateWindowsContextMenuReg`, `generateMacQuickActionScript`).
- **Bundled CLI Crate:** Also paired with standalone Rust planner/copier `copypass-cli` inside `superskiller/skillpass-space`.

## Green-Fit Capacity Planner Example

```ts
import {
  computeCapacitySummary,
  applyAutoFitSelection,
} from "@skillpass/app-copypass";

const selected = applyAutoFitSelection(items, destinationFreeBytes, "smallest_first", 64 * 1024 * 1024);
const summary = computeCapacitySummary(selected, destinationFreeBytes, 64 * 1024 * 1024);
console.log(summary.fitsAllSelected, summary.remainingBytes);
```

## OS Right-Click Integration Helpers

- **Windows Explorer (`HKCU`):** `generateWindowsContextMenuReg()` outputs a `.reg` script for file/directory `--copypass`, `--copypass-move`, and background `--copypass-dest`. *(Already automated inside SkillPass Space NSIS installer `nsis-hooks.nsh`.)*
- **macOS Finder Quick Action:** `generateMacQuickActionScript()` outputs an Automator / Shortcuts shell script forwarding Finder selections to `open -a "SkillPass Space" --args --copypass "$@"`.

To install and run the complete desktop & mobile experience, always download **SkillPass Space** from the central repository:
👉 **[github.com/superskiller/skillpass-space](https://github.com/superskiller/skillpass-space)**
