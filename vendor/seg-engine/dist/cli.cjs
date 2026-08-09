#!/usr/bin/env node
"use strict";

// src/cli/index.ts
var import_commander = require("commander");

// src/cli/commands/segment.ts
var import_node_fs = require("fs");
var import_node_path = require("path");
var import_image_size = require("image-size");
var import_seg_engine = require("seg_engine");
function generateObjectId(index) {
  return `object-${String(index + 1).padStart(2, "0")}`;
}
async function runSegment(imagePath, options) {
  const absoluteImagePath = (0, import_node_path.resolve)(imagePath);
  if (!(0, import_node_fs.existsSync)(absoluteImagePath)) {
    throw new Error(`Image not found: ${absoluteImagePath}`);
  }
  const buffer = (0, import_node_fs.readFileSync)(absoluteImagePath);
  const dimensions = (0, import_image_size.imageSize)(buffer);
  if (!dimensions.width || !dimensions.height) {
    throw new Error(`Could not read dimensions for ${absoluteImagePath}`);
  }
  const providerName = options.provider ?? "bbox";
  const provider = (0, import_seg_engine.getProvider)(providerName);
  const providerOptions = buildProviderOptions(providerName, options, dimensions.width, dimensions.height);
  const result = await provider.segment({ kind: "path", path: absoluteImagePath }, providerOptions);
  const objects = result.objects.map((detected, index) => ({
    id: generateObjectId(index),
    label: detected.label,
    geometry: detected.geometry
    // center/bounds intentionally omitted — loadDocument derives them from geometry.
  }));
  const raw = {
    version: "1.0",
    image: { src: (0, import_node_path.basename)(absoluteImagePath), width: dimensions.width, height: dimensions.height },
    objects
  };
  const doc = (0, import_seg_engine.loadDocument)(raw);
  const outPath = options.out ?? absoluteImagePath.replace(new RegExp(`${(0, import_node_path.extname)(absoluteImagePath)}$`), ".seg.json");
  (0, import_node_fs.writeFileSync)(outPath, (0, import_seg_engine.serializeDocument)(doc), "utf8");
  return outPath;
}
function buildProviderOptions(providerName, options, width, height) {
  if (providerName === "manual") {
    if (!options.objects) throw new Error('The "manual" provider requires --objects <file.json> (an array of {geometry, label}).');
    const objects = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.resolve)(options.objects), "utf8"));
    return { objects };
  }
  if (providerName === "bbox") {
    if (options.regions) {
      const regions = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.resolve)(options.regions), "utf8"));
      return { regions };
    }
    return { regions: [{ x: 0, y: 0, width, height, label: "object-01" }] };
  }
  return { ...options };
}

// src/cli/commands/inspect.ts
var import_node_fs2 = require("fs");
var import_node_path2 = require("path");
var import_seg_engine2 = require("seg_engine");
function runInspect(segmentationPath) {
  const raw = JSON.parse((0, import_node_fs2.readFileSync)((0, import_node_path2.resolve)(segmentationPath), "utf8"));
  const issues = (0, import_seg_engine2.validateDocument)(raw);
  if (issues.length > 0) {
    return { valid: false, issues, objectCount: 0, geometryTypeCounts: {}, image: null, labels: [] };
  }
  const doc = (0, import_seg_engine2.loadDocument)(raw);
  const geometryTypeCounts = {};
  for (const object of doc.objects) {
    geometryTypeCounts[object.geometry.type] = (geometryTypeCounts[object.geometry.type] ?? 0) + 1;
  }
  return {
    valid: true,
    issues: [],
    objectCount: doc.objects.length,
    geometryTypeCounts,
    image: doc.image,
    labels: doc.objects.map((o) => o.label ?? o.id)
  };
}

// src/cli/commands/normalize.ts
var import_node_fs3 = require("fs");
var import_node_path3 = require("path");
var import_seg_engine3 = require("seg_engine");
function runNormalize(segmentationPath, outPath) {
  const absolutePath = (0, import_node_path3.resolve)(segmentationPath);
  const raw = JSON.parse((0, import_node_fs3.readFileSync)(absolutePath, "utf8"));
  const doc = (0, import_seg_engine3.normalizeDocument)(raw);
  const target = outPath ? (0, import_node_path3.resolve)(outPath) : absolutePath;
  (0, import_node_fs3.writeFileSync)(target, (0, import_seg_engine3.serializeDocument)(doc), "utf8");
  return target;
}

// src/cli/commands/export.ts
var import_node_fs4 = require("fs");
var import_node_path4 = require("path");
var import_seg_engine4 = require("seg_engine");
function runExport(segmentationPath, outPath) {
  const absolutePath = (0, import_node_path4.resolve)(segmentationPath);
  const raw = JSON.parse((0, import_node_fs4.readFileSync)(absolutePath, "utf8"));
  const normalized = (0, import_seg_engine4.exportNormalizedDocument)(raw);
  const target = outPath ? (0, import_node_path4.resolve)(outPath) : absolutePath.replace(new RegExp(`${(0, import_node_path4.extname)(absolutePath)}$`), ".normalized.json");
  (0, import_node_fs4.writeFileSync)(target, JSON.stringify(normalized, null, 2), "utf8");
  return target;
}

// src/cli/commands/preview.ts
var import_node_fs5 = require("fs");
var import_node_path5 = require("path");
var import_node_child_process = require("child_process");
function runPreview(imagePath, segmentationPath) {
  const packageRoot = (0, import_node_path5.resolve)(__dirname, "..", "..", "..");
  const editorRoot = (0, import_node_path5.join)(packageRoot, "apps", "editor");
  const publicDir = (0, import_node_path5.join)(editorRoot, "public");
  if (!(0, import_node_fs5.existsSync)(editorRoot)) {
    throw new Error(`Editor app not found at ${editorRoot}. Run this command from inside the seg_engine repo.`);
  }
  (0, import_node_fs5.mkdirSync)(publicDir, { recursive: true });
  const absImage = (0, import_node_path5.resolve)(imagePath);
  const absSeg = (0, import_node_path5.resolve)(segmentationPath);
  const imageFileName = (0, import_node_path5.basename)(absImage);
  (0, import_node_fs5.copyFileSync)(absImage, (0, import_node_path5.join)(publicDir, imageFileName));
  (0, import_node_fs5.copyFileSync)(absSeg, (0, import_node_path5.join)(publicDir, "preview.seg.json"));
  (0, import_node_fs5.writeFileSync)(
    (0, import_node_path5.join)(publicDir, "preview.config.json"),
    JSON.stringify({ image: `/${imageFileName}`, segmentation: "/preview.seg.json" }, null, 2),
    "utf8"
  );
  console.log(`Staged preview assets in ${publicDir}`);
  console.log("Starting editor dev server (npm run dev)...");
  const child = (0, import_node_child_process.spawn)("npm", ["run", "dev"], { cwd: editorRoot, stdio: "inherit", shell: true });
  child.on("exit", (code) => process.exit(code ?? 0));
}

// src/cli/index.ts
var program = new import_commander.Command();
program.name("seg-engine").description("Generic visual segmentation and interactive-image engine CLI").version("0.1.0");
program.command("segment <image>").description("Run a segmentation provider over an image and write a .seg.json document").option("--provider <name>", "segmentation provider to use (manual, bbox, ...)", "bbox").option("--out <path>", "output path (default: <image>.seg.json)").option("--regions <path>", "JSON file of {x,y,width,height,label}[] for the bbox provider").option("--objects <path>", "JSON file of {geometry,label}[] for the manual provider").action(async (image, options) => {
  try {
    const outPath = await runSegment(image, options);
    console.log(`Wrote ${outPath}`);
  } catch (error) {
    failWith(error);
  }
});
program.command("inspect <segmentation>").description("Validate a segmentation document and print a summary").action((segmentation) => {
  try {
    const report = runInspect(segmentation);
    if (!report.valid) {
      console.error(`Invalid document (${report.issues.length} issue(s)):`);
      for (const issue of report.issues) console.error(`  - ${issue}`);
      process.exitCode = 1;
      return;
    }
    console.log(`image: ${report.image?.src} (${report.image?.width}x${report.image?.height})`);
    console.log(`objects: ${report.objectCount}`);
    console.log(`geometry types: ${JSON.stringify(report.geometryTypeCounts)}`);
    console.log(`labels: ${report.labels.join(", ")}`);
  } catch (error) {
    failWith(error);
  }
});
program.command("normalize <segmentation>").description("Validate + fill derived fields (center/bounds), canonical pixel-space form").option("--out <path>", "output path (default: overwrite input)").action((segmentation, options) => {
  try {
    const outPath = runNormalize(segmentation, options.out);
    console.log(`Wrote ${outPath}`);
  } catch (error) {
    failWith(error);
  }
});
program.command("export <segmentation>").description("Emit the runtime-ready normalized-coordinate JSON that SegImage consumes").option("--out <path>", "output path (default: <segmentation>.normalized.json)").action((segmentation, options) => {
  try {
    const outPath = runExport(segmentation, options.out);
    console.log(`Wrote ${outPath}`);
  } catch (error) {
    failWith(error);
  }
});
program.command("preview <image> <segmentation>").description("Open the browser segmentation editor preloaded with this image + document").action((image, segmentation) => {
  try {
    runPreview(image, segmentation);
  } catch (error) {
    failWith(error);
  }
});
function failWith(error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
program.parseAsync(process.argv);
