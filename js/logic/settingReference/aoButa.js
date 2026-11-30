/**
 * 「L青春ブタ野郎はバニーガール先輩の夢を見ない」の設定判別 参考データ。
 *
 * **設定1の数値は公開されていない**（初当たり・アオハルチャンス・機械割とも「-」）。そのため設定1は
 * NONEXISTENT_SETTING_INDEXES（[0]）で推定の対象外にする（バー・内訳に出さない）。設定1は、
 * デモ画面中に下パネルが消灯することで判別できるとされているので、チェック項目で記録する。
 *
 * 出典（2026-11調査時点）:
 * - https://nana-press.com/kaiseki/machine/1214/38855/ （設定判別）
 * - https://nana-press.com/kaiseki/machine/1214/38882/ （ST終了画面）
 * - https://nana-press.com/kaiseki/machine/1214/37867/ （スペック・機械割）
 * - https://1geki.jp/slot/l_ao_buta/0/
 *
 * 未確認事項:
 * - 青春ボーナス初当たり・アオハルチャンスの分母が通常ゲーム数か総ゲーム数かは記載なし。暫定で通常ゲーム数。要検証。
 * - アオハルチャンス出現率は「通常時のレア小役・かえでスタンプMAX・咲太クエスト達成」の合算。
 *   画面で数えるアオハルチャンスの回数が、この合算と同じ定義かは未確認。要検証。
 * - 高設定示唆の「奇数／偶数」「弱／強」などは数値が無いので、推定には使わない（参考表示のみ）。
 * - 隠れ凪のセリフ・トロフィーは従来機種からの予想で未確認のため、項目に入れていない。
 */
import { estimateSettingLikelihoods } from "../settingInference.js";

export const MACHINE_KEY = "ao_buta";
export const MACHINE_NAME = "L青春ブタ野郎はバニーガール先輩の夢を見ない";
export const MACHINE_ALIASES = [
  "青春ブタ野郎はバニーガール先輩の夢を見ない",
  "スマスロ 青春ブタ野郎はバニーガール先輩の夢を見ない",
  "L 青春ブタ野郎はバニーガール先輩の夢を見ない",
  "L青ブタ",
  "青ブタ",
  "青春ブタ野郎",
];
export const SETTING_LABELS = ["設定1", "設定2", "設定3", "設定4", "設定5", "設定6"];

/** 設定1は数値非公開（インデックス0）。 */
export const NONEXISTENT_SETTING_INDEXES = [0];

/** 青春ボーナス初当たり確率。設定1は非公開（null）。 */
export const BONUS_PROBABILITY = [null, 1 / 350.8, 1 / 336.5, 1 / 295.1, 1 / 274.6, 1 / 207.8];
/** アオハルチャンス出現率（合算）。設定1は非公開（null）。 */
export const AOHARU_PROBABILITY = [null, 1 / 63.7, 1 / 62.4, 1 / 59.4, 1 / 58.6, 1 / 57.2];
/** 機械割（設定1は非公開）。 */
export const PAYOUT_RATE = [null, 0.981, 0.993, 1.053, 1.084, 1.103];

/**
 * 打-WINには「通常ゲーム数」の行が無い。「ボーナス初当たり回数（確率）」（実例: 11回・1/271.1 → 約2,982G）の
 * 分母を、通常ゲーム数の目安として使う。打-WINの各確率は、エピソードチャンス・アオハルチャンス中などの
 * 区間を除いた分母とみられ、行ごとに分母が違う（初当たり約2,982G／エピソードチャンス約2,768G／アオハルチャンス約2,489G）。
 * 初当たりの行を使うのは、回数と分母が同じ行から出るので、初当たりの推定は分母の定義に左右されにくいため。要検証。
 * アオハルチャンス行は解析値との定義が合うか未確認なので使わない。
 */
export const DWIN_NORMAL_GAME_SOURCE = { rowLabel: "ボーナス初当たり回数（確率）" };

export const ENDING_STAMPS = [];
export const PAYOUT_OVER_HINTS = [];

export const SETTING_HINTS = [
  {
    value: "demo_panel_off",
    group: "デモ画面",
    label: "下パネルが消灯した（設定1濃厚）",
    note: "設定1の数値は非公開のため、推定の対象外です。",
  },
  { value: "end_kaede", group: "ST終了画面", label: "梓川かえで（吉スタンプ）", minSetting: 3 },
  { value: "end_shoko", group: "ST終了画面", label: "牧之原翔子（良スタンプ）", minSetting: 4 },
  { value: "end_bunny", group: "ST終了画面", label: "バニー麻衣（優スタンプ）", minSetting: 5 },
  { value: "end_all", group: "ST終了画面", label: "全員集合（極スタンプ）", minSetting: 6 },
  { value: "end_nodoka", group: "ST終了画面", label: "豊浜のどか", note: "奇数設定示唆（参考）" },
  { value: "end_tomoe", group: "ST終了画面", label: "古賀朋絵", note: "偶数設定示唆（参考）" },
  { value: "end_rio", group: "ST終了画面", label: "双葉理央", note: "高設定示唆・弱（参考）" },
  { value: "end_mai", group: "ST終了画面", label: "桜島麻衣", note: "高設定示唆・強（参考）" },
  { value: "payout_456", group: "獲得枚数表示", label: "456枚OVER", minSetting: 4 },
  { value: "payout_555", group: "獲得枚数表示", label: "555枚OVER", minSetting: 5 },
  { value: "payout_821", group: "獲得枚数表示", label: "821枚OVER", minSetting: 5 },
  { value: "payout_666", group: "獲得枚数表示", label: "666枚OVER", minSetting: 6 },
  { value: "haruruna_push", group: "青ブタジャッジ", label: "ハルルナPUSH（ヒロインチャレンジ中）", minSetting: 4 },
];

export const ESTIMATE_DESCRIPTION =
  "青春ボーナス初当たり・アオハルチャンス出現率の理論値に対して、入力した実測値がどれくらい起こりやすいかを設定2〜6で相対比較した簡易的な目安です。設定1は数値が公開されていないため対象外です（デモ画面で下パネルが消灯すれば設定1濃厚）。分母の定義は未確認で、要検証です。";

function isRecorded(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

function optionalCount(value) {
  return isRecorded(value) ? Number(value) || 0 : null;
}

function summarizeHints(hintFlags = []) {
  const seen = SETTING_HINTS.filter((hint) => hintFlags.includes(hint.value));
  return {
    minSettingSources: seen
      .filter((hint) => hint.minSetting)
      .map((hint) => ({ label: `${hint.group}「${hint.label}」`, minSetting: hint.minSetting })),
    excludedSettings: [...new Set(seen.flatMap((hint) => hint.excludes || []))].sort((a, b) => a - b),
    referenceNotes: seen.filter((hint) => hint.note).map((hint) => `${hint.group}「${hint.label}」：${hint.note}`),
  };
}

export function buildEstimate(obs) {
  // 要検証: 分母が確定するまでは通常ゲーム数を使う。
  const gameCount = Number(obs.game_count) || 0;
  const totalGameCount = isRecorded(obs.total_game_count) ? Number(obs.total_game_count) || 0 : null;
  const bonusCount = optionalCount(obs.at_count);
  const aoharuCount = optionalCount(obs.aoharu_count);
  const samples = [];

  if (bonusCount !== null) {
    samples.push({ key: "bonus", label: "青春ボーナス初当たり", k: bonusCount, n: gameCount, rates: BONUS_PROBABILITY });
  }
  if (aoharuCount !== null) {
    samples.push({ key: "aoharu", label: "アオハルチャンス", k: aoharuCount, n: gameCount, rates: AOHARU_PROBABILITY });
  }

  const flags = Array.isArray(obs.hint_flags) ? obs.hint_flags : [];
  const hintSummary = summarizeHints(flags);
  const hintMinSetting = Math.max(0, ...hintSummary.minSettingSources.map((source) => source.minSetting)) || null;
  const warningMessages = [];
  if (flags.includes("demo_panel_off")) {
    warningMessages.push("デモ画面で下パネルが消灯したため、設定1濃厚です。この推定は設定1を含まないので、当てになりません。");
  }

  return {
    settingLabels: SETTING_LABELS,
    likelihoods: estimateSettingLikelihoods(samples, { excludeIndexes: NONEXISTENT_SETTING_INDEXES }),
    hintMinSetting,
    minSettingSources: hintSummary.minSettingSources,
    samples,
    totalGameCount,
    observedMetrics: [
      { label: "青春ボーナス初当たり", value: bonusCount !== null && gameCount > 0 ? bonusCount / gameCount : null, format: "fraction" },
      { label: "アオハルチャンス", value: aoharuCount !== null && gameCount > 0 ? aoharuCount / gameCount : null, format: "fraction" },
    ],
    excludedSettings: hintSummary.excludedSettings,
    referenceHintSources: hintSummary.referenceNotes,
    warningMessages,
  };
}
