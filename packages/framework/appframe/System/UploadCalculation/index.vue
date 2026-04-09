<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import BizDocList from './BizDocList.vue';


const _this = getCurrentInstance().proxy;
const props = defineProps({

});
const state = reactive({

});
const render=()=>{
  return (<BizDocList objectId={'0001'} objectType={'BIZ_FILE'} readOnly={false}/>)
}
</script>
<style lang='less'>

</style>
