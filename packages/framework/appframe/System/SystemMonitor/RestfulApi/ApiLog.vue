<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({})

const state = reactive({
  width: 'auto',
  height: document.body.offsetHeight - 180
})

const widthChange = (width, height) => {
  state.width = width
  state.height = height - 60
}

onMounted(() => {
})

const render = () => {
  return (
      <div style={{width: state.width, height: state.height}}>
        <iframe src="http://192.168.64.184:5601" width="100%" height='100%'></iframe>
      </div>
  )
}
</script>

<style lang="less">
</style>
