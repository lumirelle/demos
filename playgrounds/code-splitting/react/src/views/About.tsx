import { kebabCase, sum } from 'es-toolkit'
import { message } from '../modules/message.ts'
import echarts from '../modules/echarts.ts'

export default function About() {
  const total = sum([1, 2, 3])

  return (
    <section>
      <h2>About</h2>
      <p>{message}</p>
      <p>ECharts v{echarts.version}</p>
      <p>es-toolkit kebabCase: {kebabCase('Hello World')}</p>
      <p>es-toolkit sum: {total}</p>
    </section>
  )
}
