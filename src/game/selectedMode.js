import { ref } from 'vue'

export const defaultMode = 'Обычный'
export const selectedMode = ref(localStorage.getItem('mode') || defaultMode)

export function selectMode(name) {
  localStorage.setItem('mode', name)
  selectedMode.value = name
}
