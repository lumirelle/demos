<script setup lang="ts">
import { chunk, sum } from 'es-toolkit'
import { ref } from 'vue'
import echarts from '../modules/echarts.ts'
import { formatMessage } from '../modules/message.ts'

const count = ref(0)
const lazyMessage = ref('')
const chunked = chunk([1, 2, 3, 4, 5], 2)
const total = sum([1, 2, 3])

async function loadLazyModule() {
  const { message } = await import('../modules/lazy.ts')
  lazyMessage.value = message
}
</script>

<template>
  <section>
    <h2>Home</h2>
    <p>{{ formatMessage('Home') }}</p>
    <p>ECharts v{{ echarts.version }}</p>
    <p>es-toolkit chunk: {{ chunked }}</p>
    <p>es-toolkit sum: {{ total }}</p>
    <p>
      <button type="button" @click="count++">
        count is {{ count }}
      </button>
    </p>
    <p>
      <button type="button" @click="loadLazyModule">
        Load async module
      </button>
    </p>
    <p v-if="lazyMessage">
      {{ lazyMessage }}
    </p>
  </section>
</template>
