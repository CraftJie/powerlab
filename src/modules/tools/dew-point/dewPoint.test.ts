import { describe, expect, it } from 'vitest'
import { calculateDewPoint } from './dewPoint'

describe('露点计算', () => {
  it('常温参考：20°C、50% RH 的露点约为 9.3°C，水汽分压约为 11.7 hPa', () => {
    const result = calculateDewPoint(20, 50)!
    expect(result.dewPoint).toBeCloseTo(9.3, 0)
    expect(result.vaporPressure).toBeCloseTo(11.7, 0)
    expect(result.depression).toBeCloseTo(10.7, 0)
  })
  it('饱和时露点等于气温，包括零下条件', () => {
    for (const temperature of [-40, -10, 0, 22, 60]) {
      expect(calculateDewPoint(temperature, 100)!.dewPoint).toBeCloseTo(temperature, 10)
    }
  })
  it('气温固定时湿度越高，露点越高；未饱和时露点低于气温', () => {
    let previous = -Infinity
    for (const humidity of [0.1, 1, 10, 30, 50, 75, 99.9]) {
      const result = calculateDewPoint(30, humidity)!
      expect(result.dewPoint).toBeGreaterThan(previous)
      expect(result.dewPoint).toBeLessThan(30)
      previous = result.dewPoint
    }
  })
  it('拒绝零湿度、越界和非有限输入', () => {
    for (const [temperature, humidity] of [
      [20, 0],
      [20, -1],
      [20, 101],
      [-41, 50],
      [61, 50],
      [NaN, 50],
      [20, Infinity],
    ]) {
      expect(calculateDewPoint(temperature!, humidity!)).toBeNull()
    }
  })
})
