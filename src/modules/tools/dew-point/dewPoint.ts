// Magnus approximation over liquid water (including supercooled water).
// T and Td are in °C, RH is a percentage, vapor pressure is in hPa.
export const MAGNUS = { a: 17.62, b: 243.12, pressure: 6.112 } as const

export function calculateDewPoint(temperature: number, humidity: number) {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(humidity) ||
    temperature < -40 ||
    temperature > 60 ||
    humidity <= 0 ||
    humidity > 100
  )
    return null

  const gamma = Math.log(humidity / 100) + (MAGNUS.a * temperature) / (MAGNUS.b + temperature)
  const dewPoint = (MAGNUS.b * gamma) / (MAGNUS.a - gamma)
  const vaporPressure = MAGNUS.pressure * Math.exp(gamma)
  return { dewPoint, depression: Math.max(0, temperature - dewPoint), vaporPressure }
}
