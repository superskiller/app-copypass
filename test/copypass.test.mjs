import test from "node:test";
import assert from "node:assert/strict";
import {
  COPYPASS_MANIFEST,
  applyAutoFitSelection,
  computeCapacitySummary,
  formatBytes,
  generateMacQuickActionScript,
  generateWindowsContextMenuReg,
  parseCopyPassCliArgs,
} from "../dist/index.js";

test("manifest advertises v2.10.0 and nativeAppId", () => {
  assert.equal(COPYPASS_MANIFEST.version, "2.10.0");
  assert.equal(COPYPASS_MANIFEST.nativeAppId, "copypass");
});

test("computeCapacitySummary marks fits vs overflow with reserveBytes", () => {
  const items = [
    { id: "1", name: "alpha.bin", sourceUri: "local:///alpha.bin", sizeBytes: 400, selected: true },
    { id: "2", name: "beta.bin", sourceUri: "local:///beta.bin", sizeBytes: 500, selected: true },
    { id: "3", name: "gamma.bin", sourceUri: "local:///gamma.bin", sizeBytes: 200, selected: false },
  ];

  // free=1000, reserve=200 => usable=800 -> alpha fits (400), beta overflows (400+500 > 800)
  const summary = computeCapacitySummary(items, 1000, 200);
  assert.equal(summary.usableFreeBytes, 800);
  assert.equal(summary.selectedCount, 2);
  assert.equal(summary.selectedBytes, 900);
  assert.equal(summary.fitsAllSelected, false);
  assert.equal(summary.remainingBytes, -100);
  assert.equal(summary.items[0].fitState, "fits");
  assert.equal(summary.items[1].fitState, "overflow");
  assert.equal(summary.items[2].fitState, "unselected");
  assert.equal(formatBytes(1536), "1.5 KB");
});

test("applyAutoFitSelection handles smallest_first, largest_first, keep_order, and fit_all", () => {
  const items = [
    { id: "a", name: "large", sourceUri: "local:///a", sizeBytes: 700, selected: false },
    { id: "b", name: "small", sourceUri: "local:///b", sizeBytes: 200, selected: false },
    { id: "c", name: "med", sourceUri: "local:///c", sizeBytes: 400, selected: false },
  ];

  const smallFirst = applyAutoFitSelection(items, 650, "smallest_first");
  assert.deepEqual(
    smallFirst.filter((i) => i.selected).map((i) => i.id),
    ["b", "c"]
  );

  const largeFirst = applyAutoFitSelection(items, 750, "largest_first");
  assert.deepEqual(
    largeFirst.filter((i) => i.selected).map((i) => i.id),
    ["a"]
  );

  const keepOrder = applyAutoFitSelection(items, 750, "keep_order");
  assert.deepEqual(
    keepOrder.filter((i) => i.selected).map((i) => i.id),
    ["a"]
  );

  const fitAll = applyAutoFitSelection(items, 100, "fit_all");
  assert.equal(fitAll.every((i) => i.selected), true);
});

test("parseCopyPassCliArgs handles copy, move, dedupe, and destination flags", () => {
  const copyIntent = parseCopyPassCliArgs([
    "SkillPass Space.exe",
    "--copypass",
    "C:\\data\\a.txt",
    "C:\\data\\a.txt",
    "C:\\data\\b",
    "--copypass-dest",
    "D:\\backup",
  ]);
  assert.equal(copyIntent.mode, "copy");
  assert.deepEqual(copyIntent.sourcePaths, ["C:\\data\\a.txt", "C:\\data\\b"]);
  assert.equal(copyIntent.destinationPath, "D:\\backup");

  const moveIntent = parseCopyPassCliArgs([
    "--copypass-move",
    "/Users/test/photo.png",
  ]);
  assert.equal(moveIntent.mode, "move");
  assert.deepEqual(moveIntent.sourcePaths, ["/Users/test/photo.png"]);
});

test("OS right-click generators produce valid Windows .reg and macOS Quick Action script", () => {
  const reg = generateWindowsContextMenuReg("C:\\Apps\\SkillPass Space.exe");
  assert.match(reg, /Windows Registry Editor Version 5\.00/);
  assert.match(reg, /SkillPassCopyPass/);
  assert.match(reg, /--copypass-move/);
  assert.match(reg, /--copypass-dest/);

  const mac = generateMacQuickActionScript("SkillPass Space");
  assert.match(mac, /open -a "SkillPass Space" --args --copypass "\$@"/);
});
