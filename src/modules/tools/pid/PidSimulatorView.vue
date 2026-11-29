<script setup lang="ts">
import { computed, reactive } from 'vue'
import { RotateCcw, SlidersHorizontal, Zap } from 'lucide-vue-next'
import type { FeatureModuleManifest } from '@core/types/module'
import { simulatePid } from './pidSimulation'

defineProps<{ module: FeatureModuleManifest }>()

const defaults = {
  kp: 2,
  ki: 0.8,
  kd: 0.12,
  sampleTime: 0.05,
  duration: 12,
  setpoint: 1,
  plantGain: 1,
  plantTimeConstant: 1,
  outputMin: -10,
  outputMax: 10,
  disturbance: 0,
  disturbanceTime: 6,
}
const params = reactive({ ...defaults })

const presets = [
  { label: '平稳 PID', values: { kp: 2, ki: 0.8, kd: 0.12 } },
  { label: '快速响应', values: { kp: 4, ki: 1.5, kd: 0.2 } },
  { label: '仅 P 控制', values: { kp: 2.5, ki: 0, kd: 0 } },
  { label: '抗扰测试', values: { kp: 2.2, ki: 0.9, kd: 0.15, disturbance: -0.25 } },
]

const result = computed(() =>
  simulatePid({
    kp: Number(params.kp),
    ki: Number(params.ki),
    kd: Number(params.kd),
    sampleTime: Number(params.sampleTime),
    duration: Number(params.duration),
    setpoint: Number(params.setpoint),
    plantGain: Number(params.plantGain),
    plantTimeConstant: Number(params.plantTimeConstant),
    outputMin: Number(params.outputMin),
    outputMax: Number(params.outputMax),
    disturbance: Number(params.disturbance),
    disturbanceTime: Number(params.disturbanceTime),
  }),
)

function applyPreset(preset: (typeof presets)[number]) {
  Object.assign(params, defaults, preset.values)
}
function reset() {
  Object.assign(params, defaults)
}
function fmt(value: number | null, digits = 2) {
  return value === null || !Number.isFinite(value) ? '—' : value.toFixed(digits)
}
const chart = computed(() => {
  const samples = result.value.samples
  const duration = samples.at(-1)!.time
  const width = 760
  const response = { left: 48, top: 22, width: 696, height: 190 }
  const control = { left: 48, top: 260, width: 696, height: 56 }
  const responseValues = samples.flatMap((sample) => [sample.output, sample.setpoint, 0])
  const responseMin = Math.min(...responseValues)
  const responseMax = Math.max(...responseValues)
  const responsePad = Math.max((responseMax - responseMin) * 0.12, 0.08)
  const yMin = responseMin - responsePad
  const yMax = responseMax + responsePad
  const controls = samples.map((sample) => sample.control)
  const controlLimit = Math.max(
    Math.abs(Number(params.outputMin)),
    Math.abs(Number(params.outputMax)),
    1,
  )
  const controlMax = Math.max(controlLimit, ...controls.map(Math.abs))
  const x = (time: number) => response.left + (time / duration) * response.width
  const y = (value: number) => response.top + ((yMax - value) / (yMax - yMin)) * response.height
  const cy = (value: number) =>
    control.top + ((controlMax - value) / (controlMax * 2)) * control.height
  const line = (points: Array<{ x: number; y: number }>) =>
    points
      .map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)},${point.y.toFixed(2)}`)
      .join(' ')
  const responsePath = line(samples.map((sample) => ({ x: x(sample.time), y: y(sample.output) })))
  const setpointPath = line([
    { x: x(0), y: y(Number(params.setpoint)) },
    { x: x(duration), y: y(Number(params.setpoint)) },
  ])
  const controlPath = line(samples.map((sample) => ({ x: x(sample.time), y: cy(sample.control) })))
  const yTicks = Array.from({ length: 5 }, (_, index) => {
    const value = yMax - ((yMax - yMin) * index) / 4
    return { value, y: y(value) }
  })
  const xTicks = Array.from({ length: 7 }, (_, index) => {
    const value = (duration * index) / 6
    return { value, x: x(value) }
  })
  return {
    width,
    response,
    control,
    responsePath,
    setpointPath,
    controlPath,
    yTicks,
    xTicks,
    yMin,
    yMax,
    controlMax,
  }
})
</script>

<template>
  <article class="pid-page" :aria-label="module.title">
    <div class="pid-layout">
      <section class="panel pid-controls" aria-labelledby="pid-controls-heading">
        <div class="pid-section-heading">
          <div>
            <h2 id="pid-controls-heading">控制器参数</h2>
            <p>改变参数后图表会即时更新</p>
          </div>
          <button type="button" class="text-link" @click="reset">
            <RotateCcw :size="13" />重置
          </button>
        </div>
        <div class="pid-param-grid">
          <label
            ><span>Kp <small>比例</small></span
            ><input v-model.number="params.kp" type="number" min="0" step="0.1"
          /></label>
          <label
            ><span>Ki <small>积分</small></span
            ><input v-model.number="params.ki" type="number" min="0" step="0.05"
          /></label>
          <label
            ><span>Kd <small>微分</small></span
            ><input v-model.number="params.kd" type="number" min="0" step="0.01"
          /></label>
        </div>
        <div class="pid-presets">
          <span>快捷配置</span>
          <div>
            <button
              v-for="preset in presets"
              :key="preset.label"
              type="button"
              @click="applyPreset(preset)"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>
        <div class="pid-section-heading secondary">
          <div>
            <h2>仿真条件</h2>
            <p>采样与对象模型</p>
          </div>
          <SlidersHorizontal :size="16" />
        </div>
        <div class="pid-form-grid">
          <label
            ><span>设定值 <small>SP</small></span
            ><input v-model.number="params.setpoint" type="number" step="0.1"
          /></label>
          <label
            ><span>采样时间 <small>s</small></span
            ><input v-model.number="params.sampleTime" type="number" min="0.005" step="0.005"
          /></label>
          <label
            ><span>仿真时长 <small>1–120 s</small></span
            ><input v-model.number="params.duration" type="number" min="1" max="120" step="1"
          /></label>
          <label
            ><span>对象增益 <small>K</small></span
            ><input v-model.number="params.plantGain" type="number" min="0.01" step="0.1"
          /></label>
          <label
            ><span>时间常数 <small>τ / s</small></span
            ><input v-model.number="params.plantTimeConstant" type="number" min="0.02" step="0.1"
          /></label>
          <label
            ><span>扰动量 <small>t ≥ 扰动时加入</small></span
            ><input v-model.number="params.disturbance" type="number" step="0.05"
          /></label>
          <label
            ><span>扰动时刻 <small>s</small></span
            ><input v-model.number="params.disturbanceTime" type="number" min="0" step="0.5"
          /></label>
        </div>
        <div class="pid-limits">
          <span>控制输出限幅</span>
          <label
            ><input
              v-model.number="params.outputMin"
              type="number"
              step="1"
              aria-label="控制输出下限" /><span>至</span
            ><input
              v-model.number="params.outputMax"
              type="number"
              step="1"
              aria-label="控制输出上限"
          /></label>
        </div>
      </section>

      <section class="panel pid-chart-panel" aria-labelledby="pid-chart-heading">
        <div class="pid-section-heading">
          <div>
            <h2 id="pid-chart-heading">闭环响应</h2>
            <p>
              <span class="legend-dot response" />过程输出 PV
              <span class="legend-dot setpoint" />设定值 SP
              <span class="legend-dot control" />控制量 MV
            </p>
          </div>
          <span class="badge"><Zap :size="12" />实时仿真</span>
        </div>
        <div class="pid-chart-wrap">
          <svg :viewBox="`0 0 ${chart.width} 350`" role="img" aria-label="PID 闭环响应曲线">
            <g class="chart-grid">
              <line
                v-for="tick in chart.yTicks"
                :key="`y-${tick.y}`"
                :x1="chart.response.left"
                :x2="chart.response.left + chart.response.width"
                :y1="tick.y"
                :y2="tick.y"
              />
              <line
                v-for="tick in chart.xTicks"
                :key="`x-${tick.x}`"
                :x1="tick.x"
                :x2="tick.x"
                :y1="chart.response.top"
                :y2="chart.control.top + chart.control.height"
              />
            </g>
            <g class="chart-labels">
              <text
                v-for="tick in chart.yTicks"
                :key="`yl-${tick.y}`"
                x="40"
                :y="tick.y + 4"
                text-anchor="end"
              >
                {{ fmt(tick.value, 1) }}
              </text>
              <text
                v-for="tick in chart.xTicks"
                :key="`xl-${tick.x}`"
                :x="tick.x"
                y="337"
                text-anchor="middle"
              >
                {{ fmt(tick.value, 0) }}s
              </text>
              <text x="50" y="242">PV / SP</text>
              <text x="50" y="254">MV</text>
            </g>
            <path class="chart-setpoint" :d="chart.setpointPath" />
            <path class="chart-response" :d="chart.responsePath" />
            <path class="chart-control" :d="chart.controlPath" />
          </svg>
        </div>
        <div class="pid-chart-caption">
          <span>响应范围 {{ fmt(chart.yMin, 2) }} ～ {{ fmt(chart.yMax, 2) }}</span
          ><span>控制量 ±{{ fmt(chart.controlMax, 1) }}</span>
        </div>
      </section>
    </div>

    <section class="pid-metrics" aria-label="性能指标">
      <div class="panel pid-metric">
        <span>上升时间 <small>10% → 90%</small></span
        ><strong>{{ fmt(result.riseTime) }} <em>s</em></strong>
      </div>
      <div class="panel pid-metric">
        <span>超调量 <small>相对设定值</small></span
        ><strong>{{ fmt(result.overshoot, 1) }} <em>%</em></strong>
      </div>
      <div class="panel pid-metric">
        <span>稳定时间 <small>±2% 误差带</small></span
        ><strong>{{ fmt(result.settlingTime) }} <em>s</em></strong>
      </div>
      <div class="panel pid-metric">
        <span>稳态误差 <small>仿真末端</small></span
        ><strong>{{ fmt(result.steadyStateError, 3) }}</strong>
      </div>
    </section>

    <section class="panel pid-note">
      <h2>模型说明</h2>
      <p>
        被控对象采用一阶模型 <code>G(s) = K / (τs + 1)</code>，控制器为并联形式
        <code>u = Kp·e + Ki·∫e·dt + Kd·de/dt</code
        >。控制输出受限幅，并在饱和且误差继续推动饱和时暂停积分，以演示常见的抗积分饱和处理。
      </p>
      <p>
        这是用于参数趋势判断的理想化仿真。实际系统还需要考虑采样延迟、测量噪声、执行器死区和离散化方式。
      </p>
    </section>
  </article>
</template>

<style scoped>
.pid-page {
  max-width: 1180px;
  margin: 0 auto;
  display: grid;
  gap: 18px;
}
.pid-layout {
  display: grid;
  grid-template-columns: minmax(270px, 0.75fr) minmax(0, 1.5fr);
  gap: 18px;
  align-items: stretch;
}
.pid-controls,
.pid-chart-panel {
  padding: 22px;
  min-width: 0;
}
.pid-section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}
.pid-section-heading h2,
.pid-note h2 {
  font-size: 16px;
}
.pid-section-heading p {
  color: var(--muted);
  font-size: 11px;
  margin-top: 4px;
}
.pid-section-heading .text-link {
  border: 0;
  padding: 2px;
}
.pid-section-heading.secondary {
  margin-top: 27px;
  padding-top: 21px;
  border-top: 1px solid var(--line);
}
.pid-section-heading.secondary > svg {
  color: var(--brand);
  margin-top: 3px;
}
.pid-param-grid,
.pid-form-grid {
  display: grid;
  gap: 10px;
}
.pid-param-grid {
  grid-template-columns: repeat(3, 1fr);
}
.pid-form-grid {
  grid-template-columns: repeat(2, 1fr);
}
.pid-param-grid label,
.pid-form-grid label {
  display: grid;
  gap: 6px;
  min-width: 0;
}
.pid-param-grid span,
.pid-form-grid span {
  font-size: 11px;
  color: var(--muted);
}
.pid-param-grid span {
  color: var(--text);
  font-weight: 600;
}
.pid-param-grid small,
.pid-form-grid small {
  color: var(--muted);
  font-weight: 400;
}
.pid-param-grid input,
.pid-form-grid input,
.pid-limits input {
  width: 100%;
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--canvas);
  color: var(--text);
  padding: 8px 9px;
  font-variant-numeric: tabular-nums;
}
.pid-param-grid input {
  font-size: 17px;
  padding: 10px 8px;
}
.pid-param-grid input:focus,
.pid-form-grid input:focus,
.pid-limits input:focus {
  outline: 2px solid var(--brand);
  outline-offset: -1px;
  border-color: var(--brand);
}
.pid-presets {
  margin-top: 18px;
  font-size: 11px;
  color: var(--muted);
}
.pid-presets > div {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.pid-presets button {
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 6px 8px;
  color: var(--muted);
  font-size: 11px;
}
.pid-presets button:hover {
  border-color: var(--brand);
  color: var(--brand);
  background: var(--brand-soft);
}
.pid-limits {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 11px;
}
.pid-limits label {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 58%;
}
.pid-limits input {
  padding: 6px 7px;
}
.pid-chart-panel {
  display: flex;
  flex-direction: column;
}
.pid-chart-panel .pid-section-heading {
  margin-bottom: 8px;
}
.pid-chart-panel .pid-section-heading p {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 13px;
}
.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  margin-left: 2px;
}
.legend-dot.response {
  background: var(--brand);
}
.legend-dot.setpoint {
  background: var(--blue);
}
.legend-dot.control {
  background: var(--amber);
}
.badge {
  font-size: 10px;
  padding: 4px 7px;
  color: var(--brand);
  border-color: var(--brand-soft);
  background: var(--brand-soft);
}
.pid-chart-wrap {
  flex: 1;
  min-height: 300px;
  display: flex;
  align-items: center;
}
.pid-chart-wrap svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}
.chart-grid line {
  stroke: var(--line);
  stroke-width: 1;
  stroke-dasharray: 3 4;
}
.chart-labels {
  fill: var(--muted);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}
.chart-labels text {
  dominant-baseline: auto;
}
.chart-setpoint,
.chart-response,
.chart-control {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.chart-setpoint {
  stroke: var(--blue);
  stroke-width: 1.5;
  stroke-dasharray: 5 4;
}
.chart-response {
  stroke: var(--brand);
  stroke-width: 2.5;
}
.chart-control {
  stroke: var(--amber);
  stroke-width: 1.7;
}
.pid-chart-caption {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  color: var(--muted);
  font-size: 10px;
  padding-top: 5px;
}
.pid-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
.pid-metric {
  padding: 15px 17px;
  display: grid;
  gap: 6px;
}
.pid-metric span {
  color: var(--muted);
  font-size: 11px;
}
.pid-metric small {
  display: block;
  margin-top: 2px;
  color: var(--muted);
  font-size: 10px;
  opacity: 0.8;
}
.pid-metric strong {
  color: var(--brand);
  font-size: 23px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.pid-metric em {
  font-size: 11px;
  font-style: normal;
  color: var(--muted);
  font-weight: 400;
}
.pid-note {
  padding: 17px 21px;
}
.pid-note p {
  color: var(--muted);
  font-size: 11px;
  line-height: 1.85;
  margin-top: 8px;
}
.pid-note code {
  color: var(--text);
  background: var(--canvas);
  border-radius: 4px;
  padding: 2px 4px;
  font:
    10px ui-monospace,
    monospace;
}
@media (max-width: 880px) {
  .pid-layout {
    grid-template-columns: 1fr;
  }
  .pid-chart-panel {
    min-height: 390px;
  }
}
@media (max-width: 560px) {
  .pid-controls,
  .pid-chart-panel {
    padding: 17px;
  }
  .pid-param-grid {
    grid-template-columns: 1fr 1fr 1fr;
    gap: 7px;
  }
  .pid-form-grid {
    gap: 8px;
  }
  .pid-metrics {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
