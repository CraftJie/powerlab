<script setup lang="ts">
import { computed, ref } from 'vue'
import { Droplets, Thermometer, RotateCcw } from 'lucide-vue-next'
import type { FeatureModuleManifest } from '@core/types/module'
import { calculateDewPoint } from './dewPoint'

defineProps<{ module: FeatureModuleManifest }>()
const temperature = ref<number | string>(22)
const humidity = ref<number | string>(45)
const presets = [
  { label: '舒适室内', temperature: 22, humidity: 45 },
  { label: '潮湿夏日', temperature: 30, humidity: 75 },
  { label: '干燥冬日', temperature: 5, humidity: 30 },
  { label: '接近饱和', temperature: 18, humidity: 95 },
]
const error = computed(() => {
  if (String(temperature.value).trim() === '' || String(humidity.value).trim() === '')
    return '请输入空气温度和相对湿度。'
  if (
    !Number.isFinite(Number(temperature.value)) ||
    Number(temperature.value) < -40 ||
    Number(temperature.value) > 60
  )
    return '空气温度需在 −40～60 °C 之间。'
  if (
    !Number.isFinite(Number(humidity.value)) ||
    Number(humidity.value) < 0 ||
    Number(humidity.value) > 100
  )
    return '相对湿度需大于 0%，且不超过 100%。'
  if (Number(humidity.value) === 0) return '相对湿度为 0% 时，没有有限的露点温度。'
  return ''
})
const result = computed(() =>
  error.value ? null : calculateDewPoint(Number(temperature.value), Number(humidity.value)),
)
function applyPreset(preset: (typeof presets)[number]) {
  temperature.value = preset.temperature
  humidity.value = preset.humidity
}
function format(value: number, digits = 2) {
  return value.toFixed(digits).replace(/^-0\.00$/, '0.00')
}
</script>
<template>
  <article class="dew-page" :aria-label="module.title">
    <div class="dew-grid">
      <section class="panel dew-inputs" aria-labelledby="conditions-heading">
        <div class="dew-section-title">
          <h2 id="conditions-heading">空气条件</h2>
          <button type="button" class="text-link" @click="applyPreset(presets[0]!)">
            <RotateCcw :size="13" />恢复默认
          </button>
        </div>
        <label class="dew-field" for="dew-temperature"
          ><span><Thermometer :size="16" />空气温度</span>
          <span class="dew-number"
            ><input
              id="dew-temperature"
              v-model.number="temperature"
              type="number"
              min="-40"
              max="60"
              step="any"
              inputmode="decimal"
              aria-describedby="temperature-help"
              :aria-invalid="!!error"
            /><span>°C</span></span
          >
        </label>
        <small id="temperature-help" class="muted">支持 −40～60 °C</small>
        <label class="dew-field" for="dew-humidity"
          ><span><Droplets :size="16" />相对湿度</span>
          <span class="dew-number"
            ><input
              id="dew-humidity"
              v-model.number="humidity"
              type="number"
              min="0.01"
              max="100"
              step="any"
              inputmode="decimal"
              aria-describedby="humidity-help"
              :aria-invalid="!!error"
            /><span>%</span></span
          >
        </label>
        <small id="humidity-help" class="muted">大于 0%，且不超过 100%</small>
        <div class="dew-presets">
          <span class="muted">常用场景</span>
          <div>
            <button
              v-for="preset in presets"
              :key="preset.label"
              type="button"
              :aria-pressed="temperature === preset.temperature && humidity === preset.humidity"
              @click="applyPreset(preset)"
            >
              {{ preset.label }}<small>{{ preset.temperature }} °C · {{ preset.humidity }}%</small>
            </button>
          </div>
        </div>
      </section>

      <section class="panel dew-result" aria-label="计算结果" aria-live="polite" aria-atomic="true">
        <div class="dew-result-label"><Droplets :size="17" />露点温度</div>
        <template v-if="result">
          <output class="dew-value" aria-label="露点温度结果"
            >{{ format(result.dewPoint) }}<span>°C</span></output
          >
          <p class="dew-interpretation">
            {{
              Number(humidity) === 100
                ? '空气已饱和，露点等于当前气温。'
                : `空气还需降温约 ${format(result.depression)} °C 才会达到饱和。`
            }}
          </p>
          <dl class="dew-metrics">
            <div>
              <dt>气温与露点差</dt>
              <dd>{{ format(result.depression) }} <span>°C</span></dd>
            </div>
            <div>
              <dt>水汽分压</dt>
              <dd>{{ format(result.vaporPressure / 10, 3) }} <span>kPa</span></dd>
            </div>
          </dl>
          <p class="dew-condensation">
            当表面温度达到或低于
            <strong>{{ format(result.dewPoint) }} °C</strong> 时，水汽可能在其表面凝结。
          </p>
          <small v-if="result.dewPoint < 0" class="muted"
            >零下结果为相对于过冷液态水的露点，不等同于霜点。</small
          >
        </template>
        <template v-else
          ><div class="dew-value">—<span>°C</span></div>
          <p class="dew-error">{{ error }}</p></template
        >
      </section>
    </div>
    <section class="panel dew-explanation" aria-labelledby="dew-method-heading">
      <h2 id="dew-method-heading">计算方法与说明</h2>
      <p>使用 Magnus 近似公式，温度 T 以 °C 计，相对湿度 RH 以百分数计：</p>
      <div class="dew-formula">
        γ = ln(RH / 100) + 17.62 × T / (243.12 + T)<br />Td = 243.12 × γ / (17.62 − γ)
      </div>
      <p>
        露点描述空气中的水汽达到饱和时的温度。相同气温下，湿度越高，露点越接近气温；相对湿度为 100%
        时，两者相等。本工具计算液态水表面的露点近似值。
      </p>
    </section>
  </article>
</template>
<style scoped>
.dew-page {
  max-width: 1040px;
  margin: 0 auto;
}
.dew-grid {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 20px;
  align-items: stretch;
}
.dew-inputs,
.dew-result {
  padding: 26px;
  min-width: 0;
}
.dew-section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}
.dew-section-title h2,
.dew-explanation h2 {
  font-size: 16px;
}
.dew-section-title button {
  border: 0;
  padding: 4px;
}
.dew-field {
  display: grid;
  gap: 9px;
  margin-top: 20px;
}
.dew-field > span:first-child {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
}
.dew-number {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  padding: 10px 14px;
  background: var(--canvas);
}
.dew-number:focus-within {
  border-color: var(--brand);
}
.dew-number input {
  width: 100%;
  min-width: 0;
  background: transparent;
  border: 0;
  color: var(--text);
  font-size: 22px;
  font-variant-numeric: tabular-nums;
}
.dew-number > span {
  color: var(--muted);
}
.dew-inputs > small {
  display: block;
  margin-top: 6px;
  font-size: 11px;
}
.dew-presets {
  margin-top: 26px;
  font-size: 11px;
}
.dew-presets > div {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 9px;
}
.dew-presets button {
  padding: 10px;
  text-align: left;
  font-size: 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
}
.dew-presets button[aria-pressed='true'],
.dew-presets button:hover {
  border-color: var(--brand);
  background: var(--brand-soft);
}
.dew-presets small {
  display: block;
  font-size: 10px;
  color: var(--muted);
  margin-top: 3px;
}
.dew-result {
  display: flex;
  flex-direction: column;
  background: linear-gradient(145deg, var(--brand-soft), var(--surface) 75%);
}
.dew-result-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--brand);
  font-size: 13px;
}
.dew-value {
  display: block;
  font-size: clamp(42px, 5vw, 64px);
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.04em;
  color: var(--brand);
  margin-top: 32px;
  font-variant-numeric: tabular-nums;
}
.dew-value > span {
  font-size: 22px;
  font-weight: 400;
  margin-left: 10px;
}
.dew-interpretation,
.dew-error {
  font-size: 12px;
  color: var(--muted);
  margin-top: 12px;
}
.dew-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin: 26px 0;
  padding: 20px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.dew-metrics dt {
  color: var(--muted);
  font-size: 11px;
}
.dew-metrics dd {
  margin: 7px 0 0;
  font-size: 21px;
  font-variant-numeric: tabular-nums;
}
.dew-metrics dd span {
  font-size: 12px;
  color: var(--muted);
}
.dew-condensation {
  margin-top: auto;
  font-size: 12px;
  line-height: 1.9;
}
.dew-result > small {
  display: block;
  margin-top: 12px;
  font-size: 11px;
}
.dew-explanation {
  padding: 16px 22px;
  margin-top: 20px;
}
.dew-explanation p {
  color: var(--muted);
  font-size: 12px;
  margin: 10px 0;
}
.dew-formula {
  padding: 12px 15px;
  border-radius: 8px;
  background: var(--canvas);
  font:
    12px/2 ui-monospace,
    monospace;
  overflow-wrap: anywhere;
}
@media (max-width: 700px) {
  .dew-grid {
    grid-template-columns: 1fr;
  }
  .dew-inputs,
  .dew-result {
    padding: 22px;
  }
}
</style>
