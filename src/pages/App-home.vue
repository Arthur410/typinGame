<template>
  <div class="app_content">
    <text-typing />
  </div>
  <App-footer></App-footer>
</template>

<script>
import textTyping from '../modules/textTyping'
import AppFooter from '../modules/App-footer'
export default {
  components: {
    textTyping,
    AppFooter
  }
}

</script>

<style scoped>

.app_content {
  width: 100%;
  display: flex;
  flex-direction:column;
  justify-content: center;
  align-items: center;
  flex-grow: 3;
}
#app {
  overflow:hidden;
}
</style>