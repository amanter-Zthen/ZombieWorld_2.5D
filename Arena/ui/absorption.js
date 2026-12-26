(() => {
  'use strict';

  const profile = typeof module !== 'undefined' ? require('../samples/absorption.js')
    : globalThis.Arena?.absorptionProfile;
  if (!profile) return;
  const {start, yieldAtSoft, decay, capRatio} = profile.saturation;

  function limits({tier, source}) {
    const band = profile.sources[source];
    if (!Number.isInteger(tier) || !profile.tiers[tier - 1] || !Number.isInteger(source) || !band)
      throw new RangeError('Invalid tier or source');
    const [soft, points] = profile.tiers[tier - 1];
    const hard = Math.min(capRatio * soft, points * profile.apPerPoint);
    return {soft, hard, fields: {
      before: ['当前 AP', 0, hard],
      energy: ['元素能值', ...profile.ranges.energy],
      efficiency: ['吸收率 %', ...profile.ranges.efficiency],
      conversion: ['纯度转化 %', band.min, band.max],
      affinity: ['同系倍率 %', ...profile.ranges.affinity]
    }};
  }

  // Integrate 1 / M_sat on normalized AP, then invert once at the final budget.
  const b = (1 - yieldAtSoft) / (1 - start);
  const atSoft = start - Math.log(yieldAtSoft) / b;
  const tail = decay * yieldAtSoft;
  function cost(x) {
    if (x <= start) return x;
    if (x <= 1) return start - Math.log1p(-b * (x - start)) / b;
    return atSoft + Math.expm1(decay * (x - 1)) / tail;
  }
  function progress(y) {
    if (y <= start) return y;
    if (y <= atSoft) return start - Math.expm1(-b * (y - start)) / b;
    return 1 + Math.log1p(tail * (y - atSoft)) / decay;
  }

  function project(values) {
    const {soft, hard, fields} = limits(values);
    for (const [key, [, min, max]] of Object.entries(fields)) {
      if (!Number.isFinite(values[key]) || values[key] < min || values[key] > max)
        throw new RangeError(key);
    }
    const {before, energy, efficiency, conversion, affinity} = values;
    // The UI supplies final M_aff in percent. Never multiply by E_eff again.
    const base = energy * efficiency * conversion * affinity / 1e6;
    const budget = cost(before / soft) + base / soft;
    const after = Math.max(before, Math.min(hard, before + base, soft * progress(budget)));
    return {before, after, base, gain: after - before, soft, hard};
  }

  const format = new Intl.NumberFormat('zh-CN', {
    maximumFractionDigits: 4, useGrouping: false, roundingMode: 'halfEven'
  }).format;

  // All inputs live only in this dialog. Never read or commit a player snapshot.
  function mount(host, ui, sourceId, initialTier = profile.defaults.tier) {
    const {defaults, tiers, sources} = profile;
    const sourceIndex = sourceId === undefined ? defaults.source : sources.findIndex(s => s.id === sourceId);
    const shelf = globalThis.Arena.shelf;
    if (!shelf?.find('profile', profile.id) || sourceIndex < 0 ||
        !Number.isInteger(initialTier) || !tiers[initialTier - 1] ||
        !shelf.find('profile', profile.id + '.K' + initialTier) ||
        !shelf.find('proposal', 'absorption.' + sources[sourceIndex].id)) {
      host.textContent = '吸收样板未通过登记，请检查样板冲突。';
      return;
    }
    const rows = Object.entries(limits(defaults).fields).map(([key, [label, min, max]]) => {
      const params = `min="${min}" max="${max}" value="${defaults[key]}" data-field="${key}"`;
      return `<div class="row">
        <label style="width:5.5em;font-size:13px" for="abs-${key}">${label}</label>
        <input type="range" ${params} step="0.1" aria-label="${label}滑杆" style="flex:1">
        <input type="number" ${params} step="any" required id="abs-${key}" inputmode="decimal"
          style="width:7em;text-align:right">
      </div>`;
    });
    host.innerHTML = `
      <div data-profile="${ui.escape(profile.id)}" data-status="${ui.escape(profile.status)}" style="font-variant-numeric:tabular-nums">
        <section class="section">
          <div class="row spread">
            <span class="label">同系融能 <span class="chip">待定参数</span></span>
            <button type="button" class="minor">还原示例</button>
          </div>
          <div class="hint">只试算本次所得，不改变角色、战斗或解锁。</div>
          <div role="status" aria-atomic="true" style="margin-top:10px"></div>
        </section>
        <section class="section" style="display:flex;flex-direction:column;gap:8px">
          <div class="row">
            <label class="hint" style="flex:1">试算阶位
              <select id="abs-tier" style="width:100%">
                ${tiers.map((_, i) => `<option value="${i + 1}">K${i + 1}</option>`).join('')}
              </select>
            </label>
            <label class="hint" style="flex:2">同系材料
              <select id="abs-source" style="width:100%">
                ${sources.map((s, i) => `<option value="${i}">${ui.escape(s.name)}</option>`).join('')}
              </select>
            </label>
          </div>
          ${rows.join('')}
          <div class="hint">元素能值 × 吸收率 × 纯度转化率 × 同系倍率，按当前 AP 计算饱和衰减。每 ${profile.apPerPoint} AP 折 1 点，不计材料风险。</div>
        </section>
      </div>`;

    const panel = host.firstElementChild;
    const find = selector => panel.querySelector(selector);
    const tier = find('#abs-tier'), source = find('#abs-source');
    const output = find('[role="status"]');
    const inputs = [...panel.querySelectorAll('input[type=number]')];
    function update(changed) {
      const values = {tier: Number(tier.value), source: Number(source.value)};
      const {fields} = limits(values);
      let error;
      for (const number of inputs) {
        const key = number.dataset.field;
        const slider = number.previousElementSibling;
        const [label, min, max] = fields[key];
        number.min = slider.min = min;
        number.max = slider.max = max;
        if (changed === tier && key === 'before' && number.valueAsNumber > max) number.value = max;
        if (changed === source && key === 'conversion') number.value = sources[values.source].initial;
        if (changed === slider) number.value = slider.value;
        values[key] = number.valueAsNumber;
        if (number.validity.valid) slider.value = number.value;
        else error ||= `请填写${label}，范围 ${min}–${max}。`;
      }
      if (error) { output.textContent = error; return; }
      const {before, after, base, gain, soft, hard} = project(values);
      const pct = value => (100 * value / hard) + '%';
      const note = before >= hard ? '已满，可调低当前 AP' : after >= hard ? '达到硬上限' : !base ? '无净能输入'
        : after > start * soft ? '饱和衰减' : '未衰减';
      output.innerHTML = `
        <div class="row spread" style="flex-wrap:wrap">
          <strong style="font-size:21px;color:var(--mint)">+${format(gain)} AP</strong>
          <span class="label">${format(before)} → ${format(after)} AP</span>
        </div>
        <div aria-hidden="true" style="display:flex;height:7px;margin:8px 0;background:var(--shade);border-radius:3px;overflow:hidden">
          <span style="width:${pct(before)};background:var(--muted)"></span>
          <span style="width:${pct(gain)};background:var(--mint)"></span>
        </div>
        <div class="hint">衰减前 +${format(base)} AP · <span style="color:var(--amber)">${note}</span></div>
        <div class="hint">${format(start * soft)} AP 起递减 · 软上限 ${soft} · 硬上限 ${hard}</div>`;
    }
    function reset() {
      tier.value = initialTier;
      source.value = sourceIndex;
      for (const input of inputs) {
        const key = input.dataset.field;
        input.value = key === 'conversion' ? sources[sourceIndex].initial : defaults[key];
      }
      update(tier);
    }
    panel.oninput = ({target}) => update(target);
    find('button').onclick = reset;
    reset();
  }

  if (typeof window !== 'undefined') window.ArenaAbsorption = mount;
  if (typeof module !== 'undefined') module.exports = {profile, project};
})();
