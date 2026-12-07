/**
 * 設定判別の結果を、外部のAI（Claudeアプリなど）に評価してもらうための依頼文を作る純粋関数。
 * このアプリ自体はAIを呼び出さない。作った文章をコピーして、利用者が自分でAIのチャットに貼る使い方。
 * 渡すデータは匿名書き出し（店舗名・台番号・メモ・正確な日付なし）と同じ範囲に限る。
 */

/** AIに頼む内容。確率計算と矛盾する断定を避けさせ、根拠と「次に分かりやすくなる条件」を求める。 */
export const AI_REVIEW_REQUESTS = [
  "設定推測の根拠を、要素ごと（初当たり・CZ・各種カウンタ・示唆など）に説明してください。どの要素が推定を一番動かしているかも示してください。",
  "サンプル数が少なくて判断に使えない要素、数値と示唆が食い違っている要素があれば指摘してください。",
  "この後、どの項目がどうなれば設定が分かりやすくなるかを、具体的に教えてください（例：あと何ゲーム回すと、どの設定が絞れるか。どの示唆が出れば何が確定するか）。",
  "入力項目になくて、あればもっと設定判別しやすくなる項目があれば提案してください（その機種で設定差があるとされるもの）。",
  "確率計算（尤度）の結果と矛盾する断定はしないでください。確実に言えないことは「言えない」と書いてください。",
];

/**
 * @param {object} exported `buildAnonymousObservationExport` の戻り値
 * @param {{MACHINE_NAME:string, ESTIMATE_DESCRIPTION?:string}} reference 機種モジュール
 * @returns {string} AIのチャットに貼る依頼文（匿名書き出しのJSON入り）
 */
export function buildAiReviewPrompt(exported, reference) {
  const requests = AI_REVIEW_REQUESTS.map((text, i) => `${i + 1}. ${text}`).join("\n");
  const note = reference?.ESTIMATE_DESCRIPTION ? `\n【この推定について】\n${reference.ESTIMATE_DESCRIPTION}\n` : "";
  return `パチスロ「${exported.machine_name}」の設定判別アプリの結果を評価してください。
likelihood_percent は、設定1〜6それぞれの「らしさ」（%）です。値がnull・0の設定は、公開数値が無い・存在しないため推定の対象外です。
${note}
【お願い】
${requests}

【データ（匿名。店舗名・台番号・メモは含みません）】
\`\`\`json
${JSON.stringify(exported, null, 2)}
\`\`\`
`;
}
