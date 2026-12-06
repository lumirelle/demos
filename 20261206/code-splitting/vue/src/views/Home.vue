<script setup lang="ts">
import { ref } from 'vue'
import echarts from '../modules/echarts'
import { formatMessage } from '../modules/message'

const count = ref(0)
const lazyMessage = ref('')

async function loadLazyModule() {
  const { message } = await import('../modules/lazy')
  lazyMessage.value = message
}
</script>

<template>
  <section>
    <h2>Home</h2>
    <p>{{ formatMessage('Home') }}</p>
    <p>ECharts v{{ echarts.version }}</p>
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
