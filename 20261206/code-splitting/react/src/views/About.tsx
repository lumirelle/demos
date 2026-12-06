import { message } from '../modules/message'
import echarts from '../modules/echarts'

export default function About() {
  return (
    <section>
      <h2>About</h2>
      <p>{message}</p>
      <p>ECharts v{echarts.version}</p>
    </section>
  )
}
