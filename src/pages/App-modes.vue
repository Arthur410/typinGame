<template>
  <div class="modes_content">
    <div class="container">
      <div class="modes_row">
        <div class="modes_choice">
          <p v-if="loading" role="status">Загрузка режимов…</p>
          <p v-if="error" role="alert">{{ error }}</p>
          <div v-for="mode in modes" class="modes_item" style="align-items: center" :key="mode.id">
            <span style="width:30px; height:30px; display:block; content:''; background:gray"></span>
            <div class="modes_item-info">
                <h2><button type="button" class="mode-title" @click="modeChange(mode.name)">{{ mode.name }}</button></h2>
                <p style="margin-top: 15px;">{{ mode.description }}</p>
                <div class="mt15"></div>
                <button v-if="!mode.base" :disabled="busy" @click="deleteMode(mode.id)">Удалить режим</button>
            </div>
          </div>
        </div>
        <div class="modes_create">
          <button :disabled="loading || busy" @click="modalChange">Создать свой режим</button>
          <dialog ref="dialog" class="mode-dialog" aria-label="Создать свой режим" @cancel.prevent="modalChange">
            <div class="modal_block">
              <button type="button" class="modal_close" aria-label="Закрыть" :disabled="busy" @click="modalChange"></button>
              <form class="modes_interface" @submit.prevent="setMode">
                <label for="mode_name" class="bold">Название режима</label>
                <input id="mode_name" type="text" v-model="modeName">
                <div class="mt15"></div>
                <label for="mode_desc" class="bold">Описание режима</label>
                <textarea id="mode_desc" v-model="modeDesc"></textarea>
                <div class="mt15"></div>
                <fieldset class="mode_types">
                  <legend class="bold">Тип режима</legend>
                  <input v-model="modeType" name="mode_type" value="withWords" id="words" type="radio" style="margin-right: 5px;">
                  <label for="words">Слова (Текст для игры будет составляться из слов введенного вами текста, перемешанных в случайном порядке)</label>
                  <div class="mt15"></div>
                  <input v-model="modeType" name="mode_type" value="wholeText" id="text" type="radio" style="margin-right: 5px;">
                  <label for="text">Текст (Цельные тексты, разделяемые пустой строкой, единственный текст на словарь также допускается)</label>
                </fieldset>
                <div class="mt15"></div>
                <label for="mode_content" class="bold">Содержание</label>
                <textarea id="mode_content" class="mode_content" v-model="modeContent"></textarea>
                <div class="mt15"></div>

                <p v-if="formError" role="alert">{{ formError }}</p>
                <button type="submit" :disabled="busy">Добавить</button>
              </form>
            </div>
          </dialog>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getModes, addMode, deleteMode } from '../game/api'
import { defaultMode, selectedMode, selectMode } from '../game/selectedMode'
export default {
  data() {
    return { modes: [], modeName: '', modeDesc: '', modeContent: '', modeType: '',
      loading: true, busy: false, error: '', formError: '' }
  },
  methods: {
    // Функция, для создания списка показа режимов
    async getFromData() {
      try {
        this.modes = (await getModes()).filter(mode => mode && typeof mode.name === 'string' && mode.id != null)
      } catch {
        this.error = 'Не удалось загрузить режимы. Проверьте, запущен ли сервер.'
      } finally {
        this.loading = false
      }
    },
    // Открытие и закрытие модального окна
    modalChange() {
      if (this.busy) return
      const dialog = this.$refs.dialog
      if (dialog.open) dialog.close()
      else {
        this.formError = ''
        dialog.showModal()
      }
    },
    // Функция для добавления режима
    async setMode() {
      if (this.busy) return
      const name = this.modeName.trim()
      const description = this.modeDesc.trim()
      const content = this.modeContent.trim()
      if (!name || !description || !content || !this.modeType) {
        this.formError = 'Заполните название, описание, содержание и тип режима.'
        return
      }
      if (this.modes.some(mode => mode.name.toLowerCase() === name.toLowerCase())) {
        this.formError = 'Режим с таким названием уже существует.'
        return
      }
      this.busy = true
      this.formError = ''
      const textBase = this.modeType === 'withWords'
        ? content.replace(/\s+/g, ' ')
        : content.split(/\r?\n/).map(text => text.trim()).filter(Boolean)
      try {
        const { data } = await addMode({ name, description, textBase, modeCreate: this.modeType, base: false })
        this.modes = [...this.modes, data]
        this.modeName = this.modeDesc = this.modeContent = this.modeType = ''
        this.$refs.dialog?.close()
      } catch {
        this.formError = 'Не удалось сохранить режим. Попробуйте ещё раз.'
      } finally {
        this.busy = false
      }
    },
    // Функция для удаления режима
    async deleteMode(id) {
      if (this.busy) return
      this.busy = true
      this.error = ''
      try {
        const mode = this.modes.find(mode => mode.id === id)
        await deleteMode(id)
        this.modes = this.modes.filter(mode => mode.id !== id)
        if (mode?.name === selectedMode.value) selectMode(defaultMode)
      } catch {
        this.error = 'Не удалось удалить режим. Попробуйте ещё раз.'
      } finally {
        this.busy = false
      }
    },
    modeChange(name) { selectMode(name) },
  },
  created() {
    this.getFromData()
  },
}
</script>

<style>

.container {
  position: unset;
}
.modes_row {
  display:flex;
}
.modes_choice {
  width: 70%;
}
.modes_create {
  margin-top: 50px;
  width: 30%;
}
.modes_create button {
  opacity: 0.7;
  padding:10px 15px;
  background: aliceblue;
  color: black;
  transition: all .2s linear;
}
.modes_create button:hover {
  opacity: 1;
}
.mode-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(80%, 60rem);
  max-height: 90vh;
  overflow: auto;
}
.mode-dialog::backdrop {
  background: rgba(0,0,0,0.6);
}
.mode-title {
  font-size: 22px;
  padding: 0;
  background: none;
  color: inherit;
}
.modal_block {
  padding:15px;
  width: 100%;
  background: #ffff;
  position: relative;
}
.modal_block label {
  margin-bottom: 5px;
}
.modal_close {
  right: 10px;
  top: 10px;
  position: absolute;
  display: block;
  width: 20px;
  height: 20px;
  padding: 0;
  cursor:pointer;
}
.modal_close:before {
  width: 100%;
  background: #3f413e;
  height: 2px;
  content:"";
  position: absolute;
  top: 50%;
  transform: rotate(45deg);
}
.modal_close:after {
  width: 100%;
  background: #3f413e;
  height: 2px;
  content:"";
  position: absolute;
  top: 50%;
  transform: rotate(-45deg);
}
.modes_item {
  cursor:pointer;
  opacity: 0.7;
  margin: 50px 0;
  display: flex;
  position: relative;
  transition: all .1s linear;
}
.modes_item .more {
  content: "";
  width: 15px;
  height: 15px;
  opacity: 0.7;
  position: absolute;
  right: 0;
  top: 0;
}
.modes_item .more:before {
  position: absolute;
  top: 50%;
  left: 50%;
  transform:translate(-50%, -50%);
  content:"";
  width: 7px;
  height: 7px;
  border: 7px solid transparent;
  border-top: 7px solid #fff;
  opacity: 0.7;
}
.modes_item:hover {
  opacity: 1;
}
.modes_item span {
  margin-right: 15px;
}
.modes_interface {
  display: flex;
  color: black;
  flex-direction: column;
}
.modes_interface button {
  background: none;
  border: 1px solid #3f413e;
}
.modes_interface input {
  padding:5px;
  border: 1px solid #3f413e;
}
.modes_interface textarea {
  resize:none;
  padding:5px;
  border: 1px solid #3f413e;
}
.bold {
  font-weight: 700;
}
.mode_types li {
  margin: 2px 0;
}

</style>