<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import SimpleDocList from '../../../Common/DocList/Operate/SimpleDocList.vue';


const _this = getCurrentInstance().proxy;
const props = defineProps({

});
const state = reactive({

});
const render=()=>{
    return (<SimpleDocList objectId={'123'} objectType={'test_for_simple_table'} readOnly={false}/>)
}
</script>
<style lang='less'>

</style>
