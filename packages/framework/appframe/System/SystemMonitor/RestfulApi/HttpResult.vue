<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {listener} from '@amix/tools'
import { onUnmounted } from 'vue';

const addOnResize = listener.addOnResize;
let removeOnResize
const attrs = useAttrs();

const props = defineProps([])
const _this = getCurrentInstance().proxy;

const state = reactive({
  result: {},
  width: document.getElementById("B020-50") ? parseInt(document.getElementById("B020-50").style.width) - 380 : 700

});

onMounted(() => {
  removeOnResize = addOnResize(setComWidth, false);
})

onUnmounted(() => {
  removeOnResize()
})

const setComWidth = () => {
  const timeout = setTimeout(() => {
    state.width = document.getElementById("B020-50") ? parseInt(document.getElementById("B020-50").style.width) - 380 : 700;
  }, 100);
  clearTimeout(timeout)
}
const setResult = (result) => {
  state.result = result;
}
const renderResult = (result) => {
  return <>
    <tr>
      <td className='site-page-header-table-tbody-firsttd'>status code</td>
      <td colSpan={4}>{result && result.status}</td>
    </tr>
    <tr>
      <td className='site-page-header-table-tbody-firsttd'>message</td>
      <td colSpan={4}>{result && result.statusText}</td>
    </tr>
    <tr>
      <td className='site-page-header-table-tbody-firsttd'>headers</td>
      <td colSpan={4}>{result && JSON.stringify(result.headers)}</td>
    </tr>
    <tr>
      <td className='site-page-header-table-tbody-firsttd'>data</td>
      <td colSpan={4}>{result && JSON.stringify(result.data)}</td>
    </tr>
  </>;
}

const render = () => {
  const {
    result
  } = state;
  return <>
    {renderResult(result)}
  </>;
}

</script>
<style lang='less'>

</style>
