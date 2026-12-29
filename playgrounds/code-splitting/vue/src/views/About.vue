<script setup lang="ts">
import { kebabCase, sum } from 'es-toolkit'
import echarts from '../modules/echarts.ts'
import { message } from '../modules/message.ts'

const kebab = kebabCase('Hello World')
const total = sum([1, 2, 3])
</script>

<template>
  <section>
    <h2>About</h2>
    <p>{{ message }}</p>
    <p>ECharts v{{ echarts.version }}</p>
    <p>es-toolkit kebabCase: {{ kebab }}</p>
    <p>es-toolkit sum: {{ total }}</p>
  </section>
</template>
