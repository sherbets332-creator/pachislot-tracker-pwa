/**
 * 収支分析画面。Flask版 templates/reports/index.html + routes/reports.py 相当。
 * 1ページに全部出すと見づらいので、「月間／年間／機種別／店舗別」のタブに分けて、選んだ1つだけを表示する
 * （`#/reports?tab=monthly|yearly|machine|shop`。既定は月間）。
 * グラフはChart.jsの代わりに自前のSVGチャート（js/ui/simpleChart.js）を使う。
 */
import {
  getYearlyTotals,
  getMonthlyTotals,
  getMachineTotals,
  getShopTotals,
  getCashoutTotalsByShop,
  getOtherAdjustmentsByShop,
} from "../repository.js";
import { commas, profitClass, escapeHtml } from "../ui/format.js";
import { renderBarChart, renderLineChart } from "../ui/simpleChart.js";
import { renderFlash } from "../ui/flash.js";
import { buildUrl } from "../router.js";

export const REPORT_TABS = [
  { key: "monthly", label: "月間" },
  { key: "yearly", label: "年間" },
  { key: "machine", label: "機種別" },
  { key: "shop", label: "店舗別" },
];

const EMPTY_ROW = (cols) => `<tr><td colspan="${cols}" class="muted">記録がありません。</td></tr>`;

function chartWrap(svg) {
  return `<div style="overflow-x:auto;"><div style="min-width:280px;">${svg}</div></div>`;
}

function yen(value) {
  return `${commas(value)}円`;
}

function renderTabs(activeKey) {
  return `<div class="report-tabs" style="display:flex;gap:6px;margin-bottom:12px;">
    ${REPORT_TABS.map(
      (tab) =>
        `<a class="btn btn-sm ${tab.key === activeKey ? "btn-primary" : ""}" style="flex:1;text-align:center;" href="${buildUrl("/reports", { tab: tab.key })}">${tab.label}</a>`
    ).join("")}
  </div>`;
}

const NOTE_INVEST_PAYOUT =
  "総現金投資額＝現金で入れた金額の合計。回収額＝獲得枚数×換金レートの合計（貯玉の使用分は含みません）。収支は貯玉の換金差額も反映した値のため、「回収額−現金投資額」とは一致しないことがあります。";

/** 月間・年間共通の表。periodLabel=1列目の見出し、rows=[{label, playCount, cashInvestment, payoutAmount, total}]。 */
function renderPeriodTable(periodLabel, rows) {
  const body = rows.length
    ? rows
        .map(
          (r) => `<tr>
            <td>${r.label}</td>
            <td>${r.playCount}</td>
            <td>${yen(r.cashInvestment)}</td>
            <td>${yen(r.payoutAmount)}</td>
            <td class="fw-bold ${profitClass(r.total)}">${yen(r.total)}</td>
          </tr>`
        )
        .join("")
    : EMPTY_ROW(5);
  return `<div style="overflow-x:auto;"><table class="simple mb-3">
    <thead><tr><th>${periodLabel}</th><th>回数</th><th>総現金投資額</th><th>回収額</th><th>収支</th></tr></thead>
    <tbody>${body}</tbody></table></div>
    <p class="muted small">${NOTE_INVEST_PAYOUT}</p>`;
}

function sumRows(rows) {
  return rows.reduce(
    (acc, r) => ({
      playCount: acc.playCount + r.playCount,
      cashInvestment: acc.cashInvestment + r.cashInvestment,
      payoutAmount: acc.payoutAmount + r.payoutAmount,
      total: acc.total + r.total,
    }),
    { playCount: 0, cashInvestment: 0, payoutAmount: 0, total: 0 }
  );
}

function renderSummaryCard(title, sum) {
  return `<div class="card mb-3">
    <div class="small muted">${title}</div>
    <div class="fw-bold ${profitClass(sum.total)}" style="font-size:1.4em;">${yen(sum.total)}</div>
    <div class="small">${sum.playCount}回 ／ 総現金投資額 ${yen(sum.cashInvestment)} ／ 回収額 ${yen(sum.payoutAmount)}</div>
  </div>`;
}

export async function renderReports(container, db, query = new URLSearchParams()) {
  const requested = query.get ? query.get("tab") : null;
  const tab = REPORT_TABS.some((t) => t.key === requested) ? requested : "monthly";

  let bodyHtml = "";

  if (tab === "monthly") {
    const monthlyAll = await getMonthlyTotals(db); // 昇順・全期間
    const rows = [...monthlyAll].reverse().map((m) => ({ ...m, label: m.ym }));
    let chartHtml = "";
    if (monthlyAll.length > 0) {
      const labels = monthlyAll.map((m) => m.ym.slice(2)); // "26-09" のように短縮
      let cumulative = 0;
      const cumulativeValues = monthlyAll.map((m) => (cumulative += m.total));
      chartHtml = `
        <div class="card mb-3">
          <div class="small muted mb-1">月別収支</div>
          ${chartWrap(renderBarChart({ labels, values: monthlyAll.map((m) => m.total) }))}
          <div class="small muted mb-1 mt-2">累計収支</div>
          ${chartWrap(renderLineChart({ labels, values: cumulativeValues, fill: true }))}
        </div>`;
    }
    bodyHtml = `
      <h2>月間集計</h2>
      ${rows.length ? renderSummaryCard("全期間の合計", sumRows(rows)) : ""}
      ${chartHtml}
      ${renderPeriodTable("年月", rows)}`;
  } else if (tab === "yearly") {
    const yearly = await getYearlyTotals(db); // 降順
    const rows = yearly.map((y) => ({ ...y, label: `${y.year}年` }));
    bodyHtml = `
      <h2>年間集計</h2>
      ${rows.length ? renderSummaryCard("全期間の合計", sumRows(rows)) : ""}
      ${renderPeriodTable("年", rows)}`;
  } else if (tab === "machine") {
    const byMachine = await getMachineTotals(db);
    const machineRows = byMachine.length
      ? byMachine
          .map(
            (m) => `<tr><td><a href="${buildUrl("/records/list", { machine_id: m.machineId })}">${escapeHtml(m.machineName)}</a></td><td>${m.playCount}</td><td>${commas(m.avgProfit)}円</td><td class="fw-bold ${profitClass(m.total)}">${commas(m.total)}円</td></tr>`
          )
          .join("")
      : EMPTY_ROW(4);
    bodyHtml = `
      <h2>機種別集計</h2>
      <table class="simple mb-3"><thead><tr><th>機種</th><th>回数</th><th>平均収支</th><th>合計収支</th></tr></thead><tbody>${machineRows}</tbody></table>`;
  } else {
    const byShop = await getShopTotals(db);
    const cashoutByShop = await getCashoutTotalsByShop(db);
    const otherAdjustments = await getOtherAdjustmentsByShop(db);
    const cashoutByShopName = new Map(cashoutByShop.map((c) => [c.shopName, c.totalCashout]));
    const shopRows = byShop.length
      ? byShop
          .map(
            (s) => `<tr>
              <td><a href="${buildUrl("/records/list", { shop_id: s.shopId })}">${escapeHtml(s.shopName)}</a></td>
              <td>${s.playCount}</td>
              <td class="fw-bold ${profitClass(s.total)}">${commas(s.total)}円</td>
              <td class="muted">${cashoutByShopName.has(s.shopName) ? `${commas(cashoutByShopName.get(s.shopName))}円` : ""}</td>
            </tr>`
          )
          .join("")
      : EMPTY_ROW(4);
    bodyHtml = `
      <h2>店舗別集計</h2>
      <table class="simple mb-3"><thead><tr><th>店舗</th><th>来店回数</th><th>合計収支</th><th>貯玉換金額（参考）</th></tr></thead><tbody>${shopRows}</tbody></table>
      ${
        otherAdjustments.length
          ? `<h2>その他調整額（獲得元の記録がない貯玉の換金差額）</h2>
             <ul>${otherAdjustments.map((o) => `<li>${escapeHtml(o.shopName)}：${commas(o.total)}円</li>`).join("")}</ul>`
          : ""
      }`;
  }

  container.innerHTML = `
    ${renderFlash()}
    <div class="calendar-header">
      <h1>収支分析</h1>
      <a class="btn btn-sm" href="${buildUrl("/records/list")}">🔍 記録を検索</a>
    </div>
    ${renderTabs(tab)}
    ${bodyHtml}
  `;
}
