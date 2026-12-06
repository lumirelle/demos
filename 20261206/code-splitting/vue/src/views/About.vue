<script setup lang="ts">
import echarts from '../modules/echarts'
import { message } from '../modules/message'
</script>

<template>
  <section>
    <h2>About</h2>
    <p>{{ message }}</p>
    <p>ECharts v{{ echarts.version }}</p>
  </section>
</template>
