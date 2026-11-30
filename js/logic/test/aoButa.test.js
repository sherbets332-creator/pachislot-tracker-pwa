/**
 * L青春ブタ野郎はバニーガール先輩の夢を見ない の設定判別ロジック（DB非依存）。設定1は数値非公開で推定対象外。
 * 実行: node js/logic/test/aoButa.test.js
 */
import assert from "node:assert/strict";
import {
  MACHINE_KEY,
  MACHINE_NAME,
  MACHINE_ALIASES,
  NONEXISTENT_SETTING_INDEXES,
  BONUS_PROBABILITY,
  AOHARU_PROBABILITY,
  buildEstimate,
} from "../settingReference/aoButa.js";
import { buildEstimateWithHints } from "../settingInference.js";
import { getReferenceByMachineName, getReferenceByKey } from "../settingReference/index.js";
import * as aoButa from "../settingReference/aoButa.js";

function test(name, fn) {
  try {
    fn();
    console.log(`OK   ${name}`);
  } catch (err) {
    console.error(`FAIL ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

test("数値表: 設定1だけnull。設定2〜6が出典の数値と一致する", () => {
  assert.deepEqual(NONEXISTENT_SETTING_INDEXES, [0]);
  for (const table of [BONUS_PROBABILITY, AOHARU_PROBABILITY]) {
    assert.equal(table.length, 6);
    assert.equal(table[0], null);
    assert.ok(table.slice(1).every((v) => v > 0));
  }
  assert.equal(Math.round((1 / BONUS_PROBABILITY[1]) * 10) / 10, 350.8);
  assert.equal(Math.round((1 / BONUS_PROBABILITY[5]) * 10) / 10, 207.8);
  assert.equal(Math.round((1 / AOHARU_PROBABILITY[1]) * 10) / 10, 63.7);
  assert.equal(Math.round((1 / AOHARU_PROBABILITY[5]) * 10) / 10, 57.2);
});

test("機種名・別名で引ける", () => {
  assert.equal(getReferenceByMachineName(MACHINE_NAME).MACHINE_KEY, MACHINE_KEY);
  for (const alias of MACHINE_ALIASES) assert.equal(getReferenceByMachineName(alias).MACHINE_KEY, MACHINE_KEY);
  assert.equal(getReferenceByKey("ao_buta"), aoButa);
});

test("推定: 設定1は常に0、残りの合計は1。初当たりが多いと高設定寄り", () => {
  const good = buildEstimate({ game_count: 3000, at_count: 14 });
  assert.equal(good.likelihoods[0], 0);
  assert.ok(Math.abs(sum(good.likelihoods) - 1) < 1e-9);
  assert.ok(good.likelihoods[5] > good.likelihoods[1]);
  const bad = buildEstimate({ game_count: 3000, at_count: 5 });
  assert.ok(bad.likelihoods[1] > bad.likelihoods[5]);
});

test("空欄は未計測（サンプルに入らない）、0は計算に使う", () => {
  assert.equal(buildEstimate({ game_count: 3000, at_count: "", aoharu_count: "" }).samples.length, 0);
  const zero = buildEstimate({ game_count: 3000, at_count: 0, aoharu_count: 0 });
  assert.equal(zero.samples.length, 2);
});

test("示唆: 極スタンプ・666枚で設定6濃厚、バーが設定6に固定される", () => {
  const e = buildEstimateWithHints(aoButa, { game_count: 3000, at_count: 10, hint_flags: ["end_all"] });
  assert.equal(e.hintMinSetting, 6);
  assert.equal(e.likelihoods[5], 1);
  assert.deepEqual(e.nonexistentSettingIndexes, [0]);
  const p = buildEstimate({ game_count: 1, hint_flags: ["payout_456", "payout_555"] });
  assert.equal(p.hintMinSetting, 5);
});

test("デモ画面の下パネル消灯で警告が出る", () => {
  assert.equal(buildEstimate({ game_count: 100 }).warningMessages.length, 0);
  assert.match(buildEstimate({ game_count: 100, hint_flags: ["demo_panel_off"] }).warningMessages[0], /設定1濃厚/);
});
