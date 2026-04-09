<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { reactive, watch } from 'vue';
import FixedAnchorItem from './FixedAnchorItem';

const _this = getCurrentInstance().proxy;
const props = defineProps({
   anchorList:Array,
   style:Object
});
const state = reactive({
    anchorList:props.anchorList
})
watch(()=>props.anchorList,(newAnchorList,oldAnchorList)=>{
    state.anchorList = newAnchorList
},{deep:true})
const render=()=>{
    if(state.anchorList.length==0){
        return null;
    }
    // console.log(state.anchorList);
    return (
        <div class='ro-fixedanchor' style={props.style}>
           {state.anchorList.map((item,index)=><><FixedAnchorItem {...item}/>{(index+1)!==state.anchorList.length?<div class={'ro-fixedanchor-divider'}></div>:null}</>)}
    </div>
    )
}
defineExpose({
    close
})
</script>
<style lang='less'>
@import './style/index.less';
</style>
