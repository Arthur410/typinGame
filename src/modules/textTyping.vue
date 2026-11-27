<template>
  <div class="text">
    <div class="container">
      <p v-if="loading" role="status">Загрузка текста…</p>
      <p v-else-if="loadError" role="alert">{{ loadError }} <button @click="load">Повторить</button></p>
      <div class="text_inner" v-else-if="!textDone">
          <div class="text_placeholder">
            <span class="text_before">{{textBefore}}</span>
            <span class="text_symbol">{{textSym}}</span>
            <span class="text_after">{{textAfter}}</span>
          </div>
          <div class="mt15"></div>
          <input class="text_input" aria-label="Текст для тренировки" :class="{ error: session.wrong }" v-model="textTyped"/>
      </div>
      <div class="mt15"></div>
      <div v-if="!textDone" class="text_progress" :key="restSymbols">Осталось набрать {{restSymbols}} символов</div>
      <div class="mt15"></div>
      <div v-if="!textDone" class="text_errors" :key="restSymbols">Кол-во ошибок: {{session.errors}}</div>
      <div class="result" style="text-align: center">
        <p class="typeSpeed" v-if="textDone">Ваша скорость составляет {{typeSpeed}} зн/мин.</p>
        <div class="mt15"></div>
        <p class="typeAccuracy" v-if="textDone">{{errorsText}}. Ваша точность составляет {{typeAccuracy}}%</p>
        <div class="mt15"></div>
        <p v-if="saveStatus === 'saving'" role="status">Сохраняем результат…</p>
        <p v-if="saveStatus === 'failed'" role="alert">Результат не сохранён. <button @click="saveResult">Повторить</button></p>
        <button v-if="textDone" :disabled="saveStatus === 'saving'" @click="textRefresh" class="text_refresh">Заново</button>
      </div>
    </div>
  </div>
</template>

<script>
import { getModes, getStatistics, saveStatistics } from '../game/api'
import { defaultMode, selectedMode, selectMode } from '../game/selectedMode'
import { createSession, generateText, updateSession } from '../game/typing.mjs'
import { localDate } from '../game/statistics.mjs'

export default {
  data() {
    return {
      session: createSession(''),
      modeName: '',
      loading: true,
      loadError: '',
      loadId: 0,
      saveStatus: '',
      pendingResult: null,
      curMax: 0,
    }
  },
  computed: {
    ready() { return !this.loading && !this.loadError },
    textDone() { return Boolean(this.session.result) },
    typeSpeed() { return this.session.result?.speed },
    typeAccuracy() { return this.session.result?.accuracy },
    errorsText() { return 'Количество ошибок: ' + this.session.errors },
    restSymbols() { return this.session.text.length - this.session.progress },
    textBefore() { return this.session.text.slice(0, this.session.progress) },
    textSym() { return this.session.text[this.session.progress] || '' },
    textAfter() { return this.session.text.slice(this.session.progress + 1) },
    textTyped: {
      get() { return this.session.input },
      set(input) { this.typeCheck(input) },
    },
  },
  methods: {
    async load() {
      const id = ++this.loadId
      this.loading = true
      this.loadError = ''
      try {
        const modes = (await getModes()).filter(mode => mode && typeof mode.name === 'string')
        if (id !== this.loadId) return
        const mode = modes.find(mode => mode.name === selectedMode.value) ||
          modes.find(mode => mode.name === defaultMode) || modes[0]
        const text = mode ? generateText(mode) : ''
        if (!text) {
          this.loadError = 'В выбранном режиме нет текста для тренировки.'
          return
        }
        this.modeName = mode.name
        if (selectedMode.value !== mode.name) selectMode(mode.name)
        this.session = createSession(text)
        this.curMax = 0
        getStatistics().then(records => {
          if (id !== this.loadId) return
          for (const entry of records) {
            if (entry?.modeName === mode.name && Number.isFinite(entry.speed)) {
              this.curMax = Math.max(this.curMax, entry.speed)
            }
          }
        }).catch(() => {})
      } catch {
        if (id === this.loadId) this.loadError = 'Не удалось загрузить режимы. Проверьте, запущен ли сервер.'
      } finally {
        if (id === this.loadId) this.loading = false
      }
    },
    typeCheck(input) {
      if (!this.ready || this.textDone) return
      this.session = updateSession(this.session, input, performance.now())
      if (!this.textDone) return

      this.pendingResult = { ...this.session.result, modeName: this.modeName, date: localDate(new Date()) }
      this.saveResult()
    },
    async saveResult() {
      if (this.saveStatus === 'saving' || !this.pendingResult) return
      const result = this.pendingResult
      this.saveStatus = 'saving'
      try {
        await saveStatistics(result)
        this.saveStatus = 'saved'
        this.pendingResult = null
        if (result.speed > this.curMax) {
          this.curMax = result.speed
          alert(`Поздравляем! ${result.speed} зн/мин. Это ваш личный рекорд в режиме «${result.modeName}»!`)
        }
      } catch {
        this.saveStatus = 'failed'
      }
    },
    textRefresh() {
      this.session = createSession(this.session.text)
      this.pendingResult = null
      this.saveStatus = ''
    },
  },
  created() { this.load() },
  beforeUnmount() { this.loadId++ },
}
</script>

<style scoped>
.text {
  width: 100%;
  position: relative;
}
.text_inner {
  background: rgba(255,255,255, 0.1);
  border-radius: 10px;
  padding:15px;
  box-shadow: 0 0 15px 5px rgba(0,0,0, 0.1125);
}
.text_placeholder {
  font-size: 32px;
  transition: all .2s linear;
  color:#fff;
  line-height: 1;
}

.text_before {
  transition: all .1s linear;
  opacity: 0.6;
}

.text_symbol {
  border-bottom: 2px solid #ffff;
}


.text_input {
  color: #ffffff;
  overflow: hidden;
  border: 1px solid #ffff;
  border-radius: 10px;
  height: 100%;
  width: 100%;
  font-size: 24px;
  padding: 5px 10px;
  background: transparent;
  margin: 0;
  line-height: 1;
  resize:none;
}

.text_input.error {
  background: #740909;
}

.text_progress, .text_errors {
  text-align: right;
}

</style>