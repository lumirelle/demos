import { chunk, sum } from 'es-toolkit'
import { useState } from 'react'
import echarts from '../modules/echarts.ts'
import { formatMessage } from '../modules/message.ts'

export default function Home() {
  const [count, setCount] = useState(0)
  const [lazyMessage, setLazyMessage] = useState('')
  const chunked = chunk([1, 2, 3, 4, 5], 2)
  const total = sum([1, 2, 3])

  async function loadLazyModule() {
    const { message } = await import('../modules/lazy.ts')
    setLazyMessage(message)
  }

  return (
    <section>
      <h2>Home</h2>
      <p>{formatMessage('Home')}</p>
      <p>ECharts v{echarts.version}</p>
      <p>es-toolkit chunk: {JSON.stringify(chunked)}</p>
      <p>es-toolkit sum: {total}</p>
      <p>
        <button type="button" onClick={() => setCount(count + 1)}>
          count is {count}
        </button>
      </p>
      <p>
        <button type="button" onClick={loadLazyModule}>
          Load async module
        </button>
      </p>
      {lazyMessage && <p>{lazyMessage}</p>}
    </section>
  )
}
