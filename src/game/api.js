import axios from 'axios'

const api = axios.create({
  baseURL: process.env.VUE_APP_API_URL || 'http://localhost:3000',
  timeout: 10000,
})

async function list(path) {
  const { data } = await api.get(path)
  if (!Array.isArray(data)) throw new Error('Ожидался список записей')
  return data
}

export const getModes = () => list('/modes')
export const getStatistics = () => list('/statistics')
export const addMode = mode => api.post('/modes', mode)
export const deleteMode = id => api.delete('/modes/' + encodeURIComponent(id))
export const saveStatistics = result => api.post('/statistics', result)
