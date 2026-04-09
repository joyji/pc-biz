<template>
   <span>{{count}}</span>
</template>
<script setup lang="jsx">
import { onBeforeUnmount, onMounted, reactive } from 'vue'

const COMPONENT_NAME = 'RoCountDown'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  //倒计时默认值
  count: {
    type: Number,
    default: 0
  },
  //倒计时结束后的回调
  countEnd: {
    type:Function
  }
})
const state = reactive({
  count: props.count
})
let timer
onMounted(() => {
  // 开始倒计时
  timer = setInterval(() => {
    state.count = state.count - 1
    if (state.count === 0) {
      // 结束倒计时
      clearInterval(timer)
      props.countEnd && props.countEnd()
    }
  }, 1000)
})
onBeforeUnmount(() => {
  // 结束倒计时
  clearInterval(timer)
})
</script>
