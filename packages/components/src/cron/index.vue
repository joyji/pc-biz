<template>
    <component :is="_renderCron"></component>
</template>

<script setup lang="jsx">
import { cache } from "@amix/tools"

const COMPONENT_NAME = 'RoCron'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  //定时任务触发的回调函数
  onChange:{
    type:Function
  },
  //定时任务的表达式
  expr:{
    type:Number
  },
  //定时任务的次数
  times: {
    type: Number,
    default: 5
  }
})

const { proxy } = getCurrentInstance()
const _this = proxy
const cronInst = ref(null);
let data = {};

const getData = () => {
  return data;
};

const _onChange = (expr, times) => {
  data = { expr, times };
  props.onChange && props.onChange(expr, times);
};

const _onLoad = () => {
  const { expr, times } = props;

  cronInst.value.contentWindow.onChange = _onChange;
  cronInst.value.contentWindow.defaultValue = { expr, times };

  const script = document.createElement('script');
  script.src = 'cron/cron.js';
  script.type = 'text/javascript';
  cronInst.value.contentWindow.document.body.appendChild(script);
};

const _renderCron = () => {
  const tempUrl = `./cron/index.htm?X-SESSION-TOKEN=${cache.getSessionId()}`
  return (
     <iframe
      ref={cronInst}
      onLoad={_onLoad}
      width="100%"
      height="100%"
      scrolling="auto"
      style={{ border: 'none' }}
      src={tempUrl}
    />
  )
}

</script>

<style lang="less">

</style>
