<template>
  <div class="statistics">
   <div class="container">
     <p v-if="loading" role="status">Загрузка статистики…</p>
     <p v-else-if="error" role="alert">{{ error }} <button @click="load">Повторить</button></p>
     <div v-else class="statistics_inner">
       <div class="row">
         <ul class="statistics_content col">
           <li class="statistics_total">Количество текстов: {{summary.count}}</li>
           <li class="statistics_speed">Средняя скорость: {{summary.speed}}</li>
           <li class="statistics_accuracy">Средняя точность: {{summary.accuracy}}</li>
           <li class="statistics_frequent">Самый частый режим - {{summary.name}}</li>
           <li class="statistics_time">Общее время печатания: {{typeTime}}</li>
         </ul>
         <div class="col">
           <LineChart :chart-options="options" :chart-data="chartData"></LineChart>
         </div>
       </div>
     </div>
   </div>
  </div>

</template>

<script>
import LineChart from '../modules/LineChart.vue'
import { getStatistics } from '../game/api'
import { summarizeStatistics } from '../game/statistics.mjs'

export default {
  components: { LineChart },
  data() {
    return {
      summary: summarizeStatistics([]),
      loading: true,
      error: '',
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } },
    }
  },
  computed: {
    typeTime() {
      const time = this.summary.time
      const formatter = new Intl.NumberFormat('ru', { style: 'unit',
        unit: time >= 3600 ? 'hour' : time >= 60 ? 'minute' : 'second', unitDisplay: 'long' })
      return formatter.format(Math.round(time / (time >= 3600 ? 3600 : time >= 60 ? 60 : 1)))
    },
    chartData() {
      return {
        labels: this.summary.points.map(point => point.label),
        datasets: [{
          label: 'Скорость',
          data: this.summary.points.map(point => point.speed),
          borderColor: 'rgba(255,255,255,0.6)',
        }],
      }
    },
  },
  created() {
    this.load()
  },
  methods: {
    async load() {
      this.loading = true
      this.error = ''
      try {
        this.summary = summarizeStatistics(await getStatistics())
      } catch {
        this.error = 'Не удалось загрузить статистику.'
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style>
.statistics {
  width: 100%;
  font-size: 24px;
  flex-grow: 1;
  height: 100%;
}

.statistics_content {
  opacity: 0.7;
}

.statistics_inner {
  height: 100%;
}

.row {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
}

.col {
  width: 50%;
}

.statistics li {
  margin: 10px 0;
}
</style>