<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import QyFileManageList from './QyFileManageList.vue';


const _this = getCurrentInstance().proxy;
const props = defineProps({

});
const state = reactive({

});
const render=()=>{
  return (<QyFileManageList/>)
}
</script>
<style lang='less'>

</style>
