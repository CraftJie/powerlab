export interface PidSimulationParams {
  kp: number
  ki: number
  kd: number
  sampleTime: number
  duration: number
  setpoint: number
  plantGain: number
  plantTimeConstant: number
  outputMin: number
  outputMax: number
  disturbance: number
  disturbanceTime: number
}

export interface PidSample {
  time: number
  setpoint: number
  output: number
  control: number
  error: number
}

export interface PidSimulationResult {
  samples: PidSample[]
  overshoot: number
  riseTime: number | null
  settlingTime: number | null
  steadyStateError: number
  peakControl: number
}

function finite(value: number, fallback: number) {
  return Number.isFinite(value) ? value : fallback
}

/** Simulate a PID loop around a first-order plant with output saturation. */
export function simulatePid(input: PidSimulationParams): PidSimulationResult {
  const p = {
    kp: Math.max(0, finite(input.kp, 0)),
    ki: Math.max(0, finite(input.ki, 0)),
    kd: Math.max(0, finite(input.kd, 0)),
    sampleTime: Math.max(0.005, finite(input.sampleTime, 0.05)),
    duration: Math.min(120, Math.max(1, finite(input.duration, 12))),
    setpoint: finite(input.setpoint, 1),
    plantGain: Math.max(0.01, finite(input.plantGain, 1)),
    plantTimeConstant: Math.max(0.02, finite(input.plantTimeConstant, 1)),
    outputMin: finite(input.outputMin, -100),
    outputMax: finite(input.outputMax, 100),
    disturbance: finite(input.disturbance, 0),
    disturbanceTime: Math.max(0, finite(input.disturbanceTime, 6)),
  }
  if (p.outputMin > p.outputMax) [p.outputMin, p.outputMax] = [p.outputMax, p.outputMin]

  const samples: PidSample[] = []
  p.sampleTime = Math.min(p.duration, Math.max(p.sampleTime, p.duration / 12000))
  const steps = Math.ceil(p.duration / p.sampleTime)
  let output = 0
  let integral = 0
  let previousError = p.setpoint
  let control = 0

  for (let index = 0; index <= steps; index += 1) {
    const time = Math.min(index * p.sampleTime, p.duration)
    const error = p.setpoint - output
    const derivative = index === 0 ? 0 : (error - previousError) / p.sampleTime
    const unclamped = p.kp * error + p.ki * integral + p.kd * derivative
    control = Math.min(p.outputMax, Math.max(p.outputMin, unclamped))

    // Conditional integration avoids the most common form of windup.
    const pushingIntoSaturation =
      (unclamped > p.outputMax && error > 0) || (unclamped < p.outputMin && error < 0)
    if (!pushingIntoSaturation) integral += error * p.sampleTime

    const nextUnclamped = p.kp * error + p.ki * integral + p.kd * derivative
    control = Math.min(p.outputMax, Math.max(p.outputMin, nextUnclamped))
    samples.push({ time, setpoint: p.setpoint, output, control, error })

    // Exact first-order propagation with a held control output, splitting at the disturbance.
    const end = Math.min(time + p.sampleTime, p.duration)
    const change = Math.max(time, Math.min(end, p.disturbanceTime))
    const advance = (dt: number, disturbance: number) => {
      const target = p.plantGain * control + disturbance
      output = target + (output - target) * Math.exp(-dt / p.plantTimeConstant)
    }
    advance(change - time, time >= p.disturbanceTime ? p.disturbance : 0)
    advance(end - change, end > p.disturbanceTime ? p.disturbance : 0)
    previousError = error
  }

  const finalOutput = samples.at(-1)?.output ?? 0
  const absoluteSetpoint = Math.max(Math.abs(p.setpoint), 1e-9)
  const direction = Math.sign(p.setpoint)
  const peak = Math.max(...samples.map((sample) => direction * sample.output), 0)
  const overshoot = direction
    ? Math.max(0, ((peak - absoluteSetpoint) / absoluteSetpoint) * 100)
    : 0
  const crossing = (fraction: number) =>
    samples.find((sample) => direction * sample.output >= absoluteSetpoint * fraction)?.time
  const riseStart = crossing(0.1)
  const riseEnd = crossing(0.9)
  const tolerance = Math.max(Math.abs(p.setpoint) * 0.02, 0.01)
  let lastOutside = -1
  samples.forEach((sample, index) => {
    if (Math.abs(sample.output - p.setpoint) > tolerance) lastOutside = index
  })
  const settlingIndex = lastOutside + 1

  return {
    samples,
    overshoot,
    riseTime:
      direction && riseStart !== undefined && riseEnd !== undefined ? riseEnd - riseStart : null,
    settlingTime: samples[settlingIndex]?.time ?? null,
    steadyStateError: Math.abs(p.setpoint - finalOutput),
    peakControl: Math.max(...samples.map((sample) => Math.abs(sample.control)), 0),
  }
}
