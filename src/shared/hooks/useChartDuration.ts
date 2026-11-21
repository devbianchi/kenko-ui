import { useLayoutEffect, useRef, useState } from 'react'
import { chartDuration } from '../utils/motion'

/** Measure on entry/new data only; resizing a finished chart must not replay its animation. */
export function useChartDuration<T extends Element>(signature: string, axis: 'width' | 'height' = 'width') {
  const ref = useRef<T>(null)
  const [duration, setDuration] = useState(() => chartDuration(0))
  useLayoutEffect(() => {
    if (!ref.current) return
    // A growing bar's bounding rect includes scale(0). Its layout size stays unchanged.
    const layoutLength = Number.parseFloat(window.getComputedStyle(ref.current)[axis])
    const length = Number.isFinite(layoutLength) ? layoutLength : ref.current.getBoundingClientRect()[axis]
    setDuration(chartDuration(length))
  }, [signature, axis])
  return { ref, duration }
}
