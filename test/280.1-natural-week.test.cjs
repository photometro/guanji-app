const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

function makeRuntime() {
  const values = new Map();
  const localStorage = {
    getItem(key) { return values.has(String(key)) ? values.get(String(key)) : null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
  };
  const context = vm.createContext({
    window: {},
    document: { getElementById() { return null; } },
    localStorage,
    console,
    setTimeout,
    clearTimeout,
  });
  vm.runInContext(read('www/js/storage.js'), context, { filename: 'www/js/storage.js' });
  vm.runInContext(read('www/js/stats.js'), context, { filename: 'www/js/stats.js' });
  return {
    context,
    setRecords(records) {
      context.fixtureRecords = records;
      vm.runInContext('records = fixtureRecords', context);
    },
    snapshot(nowIso, timezone = 'Asia/Shanghai') {
      const nowMs = Date.parse(nowIso);
      assert.ok(Number.isFinite(nowMs), `invalid fixture time: ${nowIso}`);
      context.fixtureNowMs = nowMs;
      context.fixtureTimezone = timezone;
      return JSON.parse(vm.runInContext(
        'JSON.stringify(buildStatsSnapshot({ nowMs: fixtureNowMs, zoneId: fixtureTimezone }))',
        context,
      ));
    },
  };
}

function recordsOn(dateKey, count, prefix = dateKey) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index + 1}`,
    dateKey,
    time: '12:00',
  }));
}

function loadWeekPresentation(runtime) {
  const source = read('www/js/ui-home.js');
  const start = source.indexOf('function weekDeltaState');
  const end = source.indexOf('/* ---------- 渲染：首页 ---------- */', start);
  assert.ok(start >= 0 && end > start, 'week delta presentation functions must remain in ui-home.js');
  vm.runInContext(source.slice(start, end), runtime.context, { filename: 'www/js/ui-home-week-delta.js' });
  return (snapshot) => {
    runtime.context.fixtureSnapshot = snapshot;
    return JSON.parse(vm.runInContext('JSON.stringify(weekDeltaPresentation(fixtureSnapshot))', runtime.context));
  };
}

test('Wednesday compares week-to-date with the entire previous calendar week', () => {
  const runtime = makeRuntime();
  runtime.setRecords([
    ...recordsOn('2026-12-14', 1),
    ...recordsOn('2026-12-16', 1),
    ...recordsOn('2026-12-07', 1),
    ...recordsOn('2026-12-10', 2),
    ...recordsOn('2026-12-13', 3),
  ]);

  const snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekStartKey, '2026-12-14');
  assert.equal(snapshot.previousWeekStartKey, '2026-12-07');
  assert.equal(snapshot.previousWeekEndExclusiveKey, '2026-12-14');
  assert.equal(snapshot.weekCount, 2);
  assert.equal(snapshot.previousWeekCount, 6);
  assert.equal(snapshot.weekDeltaCount, -4);
  assert.equal(snapshot.weekDelta, -67);
  assert.equal(snapshot.weekComparisonStatus, 'percentage');
  assert.equal(snapshot.weekComparisonMode, 'current_week_to_date_vs_previous_full_week');
});

test('Monday and Sunday preserve the Monday-to-Monday exclusive boundary', () => {
  const runtime = makeRuntime();
  runtime.setRecords([
    { id: 'prev-start', occurredAtMs: Date.parse('2026-12-07T00:00:00+08:00'), time: '00:00' },
    { id: 'prev-last-ms', occurredAtMs: Date.parse('2026-12-13T23:59:59.999+08:00'), time: '23:59' },
    { id: 'current-start', occurredAtMs: Date.parse('2026-12-14T00:00:00+08:00'), time: '00:00' },
  ]);
  const monday = runtime.snapshot('2026-12-14T00:05:00+08:00');
  assert.equal(monday.previousWeekCount, 2);
  assert.equal(monday.weekCount, 1);
  assert.equal(monday.weekDeltaCount, -1);

  runtime.setRecords([
    ...recordsOn('2026-12-14', 2),
    ...recordsOn('2026-12-20', 2),
    ...recordsOn('2026-12-07', 3),
    ...recordsOn('2026-12-13', 1),
  ]);
  const sunday = runtime.snapshot('2026-12-20T23:59:00+08:00');
  assert.equal(sunday.weekCount, 4);
  assert.equal(sunday.previousWeekCount, 4);
  assert.equal(sunday.weekDelta, 0);
});

test('calendar week boundaries work across month and year changes', () => {
  const runtime = makeRuntime();
  runtime.setRecords([
    ...recordsOn('2026-02-16', 2),
    ...recordsOn('2026-02-23', 1),
    ...recordsOn('2026-03-01', 1),
  ]);
  const monthBoundary = runtime.snapshot('2026-03-01T23:00:00+08:00');
  assert.equal(monthBoundary.weekStartKey, '2026-02-23');
  assert.equal(monthBoundary.previousWeekStartKey, '2026-02-16');
  assert.equal(monthBoundary.previousWeekEndExclusiveKey, '2026-02-23');
  assert.equal(monthBoundary.weekCount, 2);
  assert.equal(monthBoundary.previousWeekCount, 2);

  runtime.setRecords([
    ...recordsOn('2025-12-22', 3),
    ...recordsOn('2025-12-29', 1),
    ...recordsOn('2026-01-01', 2),
  ]);
  const yearBoundary = runtime.snapshot('2026-01-01T12:00:00+08:00');
  assert.equal(yearBoundary.weekStartKey, '2025-12-29');
  assert.equal(yearBoundary.previousWeekStartKey, '2025-12-22');
  assert.equal(yearBoundary.previousWeekEndExclusiveKey, '2025-12-29');
  assert.equal(yearBoundary.weekCount, 3);
  assert.equal(yearBoundary.previousWeekCount, 3);
});

test('timezone conversion assigns the same timestamp to the expected local week', () => {
  const runtime = makeRuntime();
  const boundaryTimestamp = Date.parse('2026-12-13T16:30:00Z');
  runtime.setRecords([{ id: 'zone-boundary', occurredAtMs: boundaryTimestamp, time: '00:30' }]);
  const shanghai = runtime.snapshot('2026-12-14T12:00:00Z', 'Asia/Shanghai');
  const losAngeles = runtime.snapshot('2026-12-14T12:00:00Z', 'America/Los_Angeles');
  assert.equal(shanghai.todayKey, '2026-12-14');
  assert.equal(shanghai.weekCount, 1);
  assert.equal(losAngeles.todayKey, '2026-12-14');
  assert.equal(losAngeles.previousWeekCount, 1);
  assert.equal(losAngeles.weekCount, 0);
});

test('zero-base states are explicit and unavailable is not confused with zero', () => {
  const runtime = makeRuntime();
  runtime.setRecords([]);
  let snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekComparisonStatus, 'unchanged_zero');
  assert.equal(snapshot.weekDelta, null);
  assert.equal(snapshot.weekDeltaCount, 0);

  runtime.setRecords(recordsOn('2026-12-14', 2));
  snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekComparisonStatus, 'new');
  assert.equal(snapshot.weekDelta, null);
  assert.equal(snapshot.weekDeltaCount, 2);

  runtime.setRecords(recordsOn('2026-12-07', 2));
  snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekComparisonStatus, 'percentage');
  assert.equal(snapshot.weekDelta, -100);
  assert.equal(snapshot.weekDeltaCount, -2);

  runtime.setRecords([]);
  snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00', 'Not/A_Time_Zone');
  assert.equal(snapshot.weekComparisonStatus, 'unavailable');
  assert.equal(snapshot.weekDelta, null);
});

test('invalid and future dates are excluded while legacy dateKey records remain counted', () => {
  const runtime = makeRuntime();
  runtime.setRecords([
    ...recordsOn('2026-12-14', 1, 'legacy-current'),
    ...recordsOn('2026-12-07', 1, 'legacy-previous'),
    { id: 'invalid', dateKey: '2026-02-31', time: '12:00' },
    { id: 'future', dateKey: '2026-12-17', time: '12:00' },
  ]);
  const snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekCount, 1);
  assert.equal(snapshot.previousWeekCount, 1);
  assert.equal(snapshot.excludedInvalidRecords, 1);
  assert.equal(snapshot.excludedFutureRecords, 1);
  assert.equal(snapshot.weekDelta, 0);
});

test('create, edit and delete fixture changes update the same snapshot producer', () => {
  const runtime = makeRuntime();
  const fixture = [
    ...recordsOn('2026-12-14', 1, 'current'),
    ...recordsOn('2026-12-07', 1, 'previous'),
  ];
  runtime.setRecords(fixture);
  let snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekDelta, 0);

  fixture.push(...recordsOn('2026-12-15', 1, 'created'));
  runtime.setRecords(fixture);
  snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekDelta, 100);

  fixture.find((record) => record.id === 'created-1').dateKey = '2026-12-08';
  runtime.setRecords(fixture);
  snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekDelta, -50);

  fixture.splice(fixture.findIndex((record) => record.id === 'created-1'), 1);
  runtime.setRecords(fixture);
  snapshot = runtime.snapshot('2026-12-16T12:00:00+08:00');
  assert.equal(snapshot.weekDelta, 0);
});

test('WebView presentation keeps percent and maps zero-base cases to neutral copy', () => {
  const runtime = makeRuntime();
  const present = loadWeekPresentation(runtime);
  const base = { weekComparisonMode: 'current_week_to_date_vs_previous_full_week' };
  assert.deepEqual(present({ ...base, weekComparisonStatus: 'percentage', weekDelta: 25 }), {
    state: 'up', text: '', animate: true, value: 25,
  });
  assert.deepEqual(present({ ...base, weekComparisonStatus: 'new', weekDelta: null }), {
    state: 'up', text: '新增', animate: false, value: null,
  });
  assert.deepEqual(present({ ...base, weekComparisonStatus: 'unchanged_zero', weekDelta: null }), {
    state: 'plain', text: '持平', animate: false, value: null,
  });
  assert.deepEqual(present({ ...base, weekComparisonStatus: 'unavailable' }), {
    state: 'plain', text: '—', animate: false, value: null,
  });
  assert.equal(present({ weekComparisonStatus: 'percentage', weekDelta: 50 }).text, '—');
});

test('Native, widget, AI and behavior cache paths bind to the new rule contract', () => {
  const home = read('android/app/src/main/java/com/guanji/app/NativeHomeSurface.kt');
  const widget = read('android/app/src/main/java/com/guanji/app/WidgetStatsPlugin.kt');
  const normalizer = read('android/app/src/main/java/com/guanji/app/core/stats/StatsSnapshotNormalizer.kt');
  const bridge = read('www/js/behavior-bridge.js');
  const ai = read('www/js/ai.js');
  const records = read('www/js/records.js');
  const storage = read('www/js/storage.js');
  const index = read('www/index.html');

  assert.match(storage, /STATS_RULE_VERSION\s*=\s*'3\.60\.1-natural-week-full-v1'/);
  assert.match(read('www/js/stats.js'), /STATS_RULE_VERSION\}\|\$\{zoneId\}\|\$\{todayKey\}/);
  assert.match(index, /js\/behavior-bridge\.js\?v=214/);
  assert.match(home, /ContractVersions\.STATS_RULE_VERSION/);
  assert.match(home, /ContractVersions\.WEEK_COMPARISON_MODE/);
  assert.match(widget, /ContractVersions\.STATS_RULE_VERSION/);
  assert.match(widget, /weekComparisonStatus/);
  assert.match(normalizer, /normalizedWeekComparisonStatus/);
  assert.match(records, /weekComparisonMode:\s*statsSnapshot\.weekComparisonMode/);
  assert.match(records, /weekComparisonMode:\s*value\.weekComparisonMode/);
  assert.match(ai, /cache\.statsRuleVersion\s*\|\|\s*''\)\s*!==\s*insightCurrentRuleVersion\(\)/);
  assert.match(bridge, /const cacheKey = `\$\{revision\}:\$\{ruleVersion\}`/);
  assert.match(bridge, /statsRuleVersion:\s*ruleVersion/);
});
