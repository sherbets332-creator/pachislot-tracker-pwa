/**
 * AI評価の依頼文（js/logic/aiReviewPrompt.js）のテスト。
 * 実行: node js/logic/test/aiReviewPrompt.test.js
 */
import assert from "node:assert/strict";
import { buildAiReviewPrompt, AI_REVIEW_REQUESTS } from "../aiReviewPrompt.js";
import { buildAnonymousObservationExport } from "../anonymousExport.js";
import { buildEstimateWithHints } from "../settingInference.js";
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

const observation = {
  id: 7, shop_id: 3, machine_id: 4, machine_number: "656", memo: "秘密ホール本店の朝イチ",
  play_date: "2026-11-30", game_count: 3000, at_count: 10, hint_flags: [],
};

test("依頼文: 機種名・5つのお願い・匿名JSONが入り、店舗名・台番号・メモ・日付は入らない", () => {
  const estimate = buildEstimateWithHints(aoButa, observation);
  const exported = buildAnonymousObservationExport(observation, aoButa, estimate);
  const prompt = buildAiReviewPrompt(exported, aoButa);
  assert.ok(prompt.includes(aoButa.MACHINE_NAME));
  assert.equal(AI_REVIEW_REQUESTS.length, 5);
  for (const request of AI_REVIEW_REQUESTS) assert.ok(prompt.includes(request));
  assert.ok(prompt.includes('"likelihood_percent"'));
  assert.ok(prompt.includes('"play_year_month": "2026-11"'));
  assert.ok(prompt.includes(aoButa.ESTIMATE_DESCRIPTION));
  for (const secret of ["秘密ホール", "656", "2026-11-30"]) assert.ok(!prompt.includes(secret), secret);
});

test("推定が無い（null）ときも依頼文を作れる", () => {
  const exported = buildAnonymousObservationExport(observation, aoButa, null);
  assert.ok(buildAiReviewPrompt(exported, aoButa).includes('"estimate": null'));
});
