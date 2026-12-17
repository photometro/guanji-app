const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const reportDir = path.join(root, 'debug', 'visual-migration', '#280-p6-elastic-20260922');
const reportPath = path.join(reportDir, 'p6-report.json');
fs.mkdirSync(reportDir, { recursive: true });

function readJson(relativePath) {
  const file = path.join(root, relativePath);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

const checks = [];
function check(name, ok, detail) {
  checks.push({ name, ok: Boolean(ok), detail });
}

const p5Reports = fs.readdirSync(path.join(root, 'debug', 'visual-migration'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith('#280-p5-regression-'))
  .map((entry) => path.join('debug', 'visual-migration', entry.name, 'p5-report.json'))
  .filter((relativePath) => fs.existsSync(path.join(root, relativePath)))
  .map((relativePath) => ({
    relativePath,
    report: readJson(relativePath),
  }))
  .filter(({ report }) => report.issue === '#280' && report.phase === 'P5-current-device-regression')
  .sort((a, b) => Date.parse(b.report.generatedAt || 0) - Date.parse(a.report.generatedAt || 0));
if (!p5Reports.length) throw new Error('No valid #280 P5 regression report was found.');
const normalizedRelativePath = (relativePath) => relativePath.replaceAll(path.sep, '/');
const latestBatchReport = (batch) => p5Reports.find(({ relativePath }) => normalizedRelativePath(relativePath).endsWith(`-${batch}/p5-report.json`)) || null;
const p5Meizu = latestBatchReport('meizu');
const p5OnePlus = latestBatchReport('oneplus');
const p5Sources = [p5Meizu, p5OnePlus].filter(Boolean);
const expectedP5Scope = ['cold-start', 'hot-resume', 'force-stop-restart', 'home', 'calendar', 'record', 'timer', 'insight', 'settings', 'backup', 'input-sheet'];
const p5DeviceMap = new Map();
let p5SourceContractsValid = p5Sources.length === 2
  && p5Meizu?.report.devices?.length === 2
  && p5OnePlus?.report.devices?.length === 1;
for (const source of p5Sources) {
  const { relativePath, report } = source;
  const expectedBatchStatus = normalizedRelativePath(relativePath).endsWith('-meizu/p5-report.json')
    ? ['current_meizu_batch_passed_pending_oneplus', 'passed']
    : ['passed_oneplus_only_pending_meizu_merge', 'passed'];
  const versionsValid = report.versionName === p5Meizu?.report.versionName
    && Number(report.versionCode) === Number(p5Meizu?.report.versionCode)
    && report.installedVersions?.every((device) => device.versionName === report.versionName && Number(device.versionCode) === Number(report.versionCode));
  const scopeValid = Array.isArray(report.scope) && report.scope.length === expectedP5Scope.length
    && expectedP5Scope.every((route, index) => report.scope[index] === route);
  p5SourceContractsValid = p5SourceContractsValid
    && report.packageName === 'com.guanji.app'
    && expectedBatchStatus.includes(report.status)
    && report.checks?.currentDeviceBatchPass === true
    && versionsValid
    && scopeValid;
  for (const device of report.devices || []) {
    if (p5DeviceMap.has(device.serial)) p5SourceContractsValid = false;
    else p5DeviceMap.set(device.serial, { ...device, evidenceSource: relativePath.replaceAll(path.sep, '/') });
  }
}
const mergedP5Devices = Array.from(p5DeviceMap.values());
const p5CoverageComplete = p5DeviceMap.size === 3
  && mergedP5Devices.filter((device) => device.evidenceSource.endsWith('-meizu/p5-report.json')).length === 2
  && mergedP5Devices.filter((device) => device.evidenceSource.endsWith('-oneplus/p5-report.json')).length === 1;
const p5PerDeviceChecksPass = p5CoverageComplete && mergedP5Devices.every((device) =>
  device.checks?.lifecycleEvidence === true
  && device.checks?.routeEvidence === true
  && device.checks?.snapshotStable === true
  && device.checks?.startupEmptyWindow === false
  && device.checks?.timerPreferenceRestored === true
  && device.checks?.noActivityError === true
  && (!device.evidenceSource.endsWith('-oneplus/p5-report.json') || device.checks?.timerCancelled === true));
const p5Complete = p5SourceContractsValid && p5CoverageComplete && p5PerDeviceChecksPass;
const p5Status = p5Complete ? 'passed_cross_batch_same_build_matrix' : 'blocked';
const p5SnapshotIntegrityPassed = p5CoverageComplete && mergedP5Devices.every((device) =>
  device.checks?.snapshotStable === true
  && device.checks?.startupEmptyWindow === false
  && device.checks?.timerPreferenceRestored === true
  && device.checks?.noActivityError === true);
const p5GeneratedAt = p5Sources.map((source) => source.report.generatedAt).filter(Boolean).sort().at(-1) || null;

const p4 = readJson('debug/visual-migration/#280-p4-responsive/p4-report.json');
const r9 = readJson('debug/visual-migration/#280-r9-record-details-layout-20260921/record-details-layout-after-fix.json');
const audit = readJson('debug/visual-migration/#280-p0-baseline/responsive-audit.json');
const ledger = read('docs/native-rewrite/MIGRATION-LEDGER.md');
const checklist = read('docs/native-rewrite/NATIVE-MIGRATION-CHECKLIST.md');
const gate = read('docs/native-rewrite/MIGRATION-GATE.md');
const reuse = read('docs/REUSE-RULES.md');
const improvements = read('IMPROVEMENTS.md');
const packageJson = readJson('package.json');

const sdkRoot = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const adbCandidates = [
  process.env.GUANJI_ADB,
  sdkRoot ? path.join(sdkRoot, 'platform-tools', 'adb.exe') : null,
  'adb',
].filter(Boolean);
const adbPath = adbCandidates.find((candidate) => candidate === 'adb' || fs.existsSync(candidate));
let currentConnectedSerials = [];
const currentDeviceSources = {};
const currentConnectedModels = [];
const adbPorts = [5037];
if (adbPath) {
  for (const port of adbPorts) {
    const adb = spawnSync(adbPath, ['-H', '127.0.0.1', '-P', String(port), 'devices'], { encoding: 'utf8' });
    if (adb.status !== 0) throw new Error(`ADB 5037 unavailable. See docs/ADB-TROUBLESHOOTING.md. ${adb.error?.message || adb.stderr}`);
    if (adb.status !== 0) continue;
    for (const [serial, state] of adb.stdout.split(/\r?\n/).slice(1).map((line) => line.trim().split(/\s+/))) {
      if (!serial || state !== 'device') continue;
      if (!currentDeviceSources[serial]) currentDeviceSources[serial] = [];
      currentDeviceSources[serial].push(port);
    }
  }
  currentConnectedSerials = Object.keys(currentDeviceSources).sort();
  for (const serial of currentConnectedSerials) {
    const manufacturer = spawnSync(adbPath, ['-H', '127.0.0.1', '-P', '5037', '-s', serial, 'shell', 'getprop', 'ro.product.manufacturer'], { encoding: 'utf8' });
    const model = spawnSync(adbPath, ['-H', '127.0.0.1', '-P', '5037', '-s', serial, 'shell', 'getprop', 'ro.product.model'], { encoding: 'utf8' });
    if (manufacturer.status === 0 && model.status === 0) {
      currentConnectedModels.push(`${manufacturer.stdout.trim()} ${model.stdout.trim()}`.trim());
    }
  }
}
const hasCurrentMeizu = currentConnectedModels.some((model) => /meizu/i.test(model));
const hasCurrentOnePlus = currentConnectedModels.some((model) => /oneplus|plz110/i.test(model));

check('P4 responsive gate passed', p4.status === 'passed', p4.status);
const p4Coverage = p4.matrixCoverage?.runtimeEvidence || {};
check('P4 has complete three-device set', p4Coverage.missingRequiredDevices?.length === 0 && p4Coverage.fixtureDevices?.length === 3, {
  fixtureDevices: p4Coverage.fixtureDevices,
  missingRequiredDevices: p4Coverage.missingRequiredDevices,
});
check('P4 has no missing dimensions', p4Coverage.missingDimensions?.length === 0, p4Coverage.missingDimensions);
check('P6 current batch includes Meizu and OnePlus', Boolean(hasCurrentMeizu && hasCurrentOnePlus), {
  adbPath,
  currentConnectedModels,
  currentDeviceSources,
  adbPorts,
  required: 'at least one Meizu (21/18S) + OnePlus PLZ110',
});
check('P5 regression passed from current same-build device batches', p5Complete, {
  status: p5Status,
  sources: p5Sources.map(({ relativePath }) => relativePath.replaceAll(path.sep, '/')),
  sourceContractsValid: p5SourceContractsValid,
  completeDeviceSet: p5CoverageComplete,
  perDeviceChecksPass: p5PerDeviceChecksPass,
});
check('P5 current-device snapshot and data-protection checks pass', p5SnapshotIntegrityPassed, mergedP5Devices.map((device) => ({ serial: device.serial, checks: device.checks })));
check('P5 startup empty window is closed', p5CoverageComplete && mergedP5Devices.every((device) => device.checks?.startupEmptyWindow === false), mergedP5Devices.map((device) => ({ serial: device.serial, startupEmptyWindow: device.checks?.startupEmptyWindow })));
check('P5 lifecycle and route evidence pass', p5CoverageComplete && mergedP5Devices.every((device) => device.checks?.lifecycleEvidence && device.checks?.routeEvidence && device.checks?.noActivityError), 'merged current-build P5 device matrix');
check('R9 record-details layout passed', r9.status === 'passed' && r9.devices?.length === 3, {
  status: r9.status,
  devices: r9.devices?.map((device) => device.name || device.serial),
});
check('R9 footer and safe-area contract is present', r9.devices?.every((device) => Math.abs(device.cardBottomMinusFooterBottomDp - 20) <= 2 && device.footerOverlapsOptions === false && device.footerClipped === false && device.buttonsClipped === false), r9.devices?.map((device) => ({ name: device.name, footerGapDp: device.cardBottomMinusFooterBottomDp, clipped: device.footerClipped || device.buttonsClipped })));
check('P0/P1 responsive audit is no longer fail-pending', audit.status === 'p0_p1_static_pass_pending_p4_p5' || audit.status === 'passed' || audit.status === 'p0_p1_passed', audit.status);
check('Migration gate and checklist are available', gate.includes('同状态证据闸门') && checklist.includes('D. 位置、安全区和滚动'), 'MIGRATION-GATE.md + NATIVE-MIGRATION-CHECKLIST.md');
check('Reuse rules contain the P5 startup contract', reuse.includes('8.14 启动聚合快照时序与空覆盖保护规则'), 'docs/REUSE-RULES.md 8.14');
check('Migration ledger keeps #280 pending final signoff', ledger.includes('| #280 |') && ledger.includes('implemented_pending_final_signoff'), 'do not mark #280 verified at P6');
check('P6 plan records VC as an independent branch', improvements.includes('VC0–VC6') && improvements.includes('两个必须同时通过的验收维度'), 'VC branch is not P6');
check('P6 verifier is exposed', packageJson.scripts?.['verify:280:p6'] === 'node debug/verify-280-p6-elastic.cjs', packageJson.scripts?.['verify:280:p6']);
check('No P6 device special-case implementation', !/(isMeizu|OnePlus|PLZ110)/.test(read('android/app/src/main/java/com/guanji/app/NativeWindowMetrics.kt')), 'NativeWindowMetrics has no device branch');

const passed = checks.every((item) => item.ok);
const result = {
  issue: '#280',
  phase: 'P6-elastic-closeout',
  generatedAt: new Date().toISOString(),
  status: passed ? 'passed' : 'blocked',
  passed,
  scope: [
    'P0/P1 responsive audit evidence',
    'P4 automatic responsive gate',
    'P5 three-device lifecycle/route/data-protection regression',
    'R9 record-details footer and safe-area contract',
    'migration gate/checklist/reuse-rule closure',
  ],
  independentVisualBranch: {
    name: 'VC0–VC6 cross-device visual consistency',
    isP6AcceptanceCondition: false,
    currentGate: 'red_baseline',
    note: '字体、阴影和视觉重量属于 #280 并行阻断分支，不改变本 P6 弹性布局结论。',
  },
  currentDeviceBatch: {
    adbPath,
    connectedSerials: currentConnectedSerials,
    deviceSources: currentDeviceSources,
    adbPorts,
    hasMeizu: hasCurrentMeizu,
    hasOnePlus: hasCurrentOnePlus,
    rule: 'At most two phones may be connected. The shared ADB server on 5037 must list one Meizu and OnePlus.',
  },
  p5Evidence: {
    reports: p5Sources.map(({ relativePath }) => relativePath.replaceAll(path.sep, '/')),
    generatedAt: p5GeneratedAt,
    status: p5Status,
    snapshotIntegrityPassed: Boolean(p5SnapshotIntegrityPassed),
    devices: mergedP5Devices.map((device) => ({ serial: device.serial, checks: device.checks, evidenceSource: device.evidenceSource })),
  },
  checks,
  nextGate: passed
    ? 'Implement VC4–VC6 in order, then P7 final #280 closeout; #281 remains blocked'
    : !p5SnapshotIntegrityPassed
      ? 'investigate current P5 snapshot instability, rerun P5, then complete the current Meizu + OnePlus batch before P7'
      : !hasCurrentOnePlus
        ? 'connect OnePlus and run the required current Meizu + OnePlus P5/P6 batch before P7'
        : !p5Complete
          ? 'complete matching-build P5 evidence for all required devices, then rerun P6 before P7'
          : 'repair failed P6 elastic evidence before P7',
};

fs.writeFileSync(reportPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(result, null, 2));
if (!passed) process.exit(1);
