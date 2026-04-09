<template>
    <component :is="_render"/>
</template>
<script setup lang="jsx">

// import {BreakLimits} from "@amix/components";


import {post} from "@amix/components/src/rest";


const props = defineProps({
  objectId:String,
  objectType:String,
  procId:String,
  param:Object,
  readOnly:Boolean,
})
const state = reactive({
  breakLimitList: [],
  block:undefined,
  applyId:null
})
onMounted(()=>{
  getBreakLimitList()
})
const getBreakLimitList= (callback)=>{
  let params = {
    objectId:props.param?.workflowTask?.workflowProc?.objectId,
    objectType:props.param?.workflowTask?.workflowProc?.objectType,
    procId:props.param?.workflowTask?.workflowProc?.procId,
  }
    post(`/detector/getBreakInfo/${params.procId}`, params, undefined, 'config').then((value) => {
    if(value){
      //已突破限制的数据
      let blocks = []
      let list = value.data?.breakItemList
      list.map(item=>{
        let block = blocks.find(i=>i.groupCode===item.groupCode)
        if(!block){
          blocks.push({header:item.groupCode,items:[item]})
        }else{
          blocks.find(i=>i.title===item.groupCode).items.push(item)
        }
      })
      state.blocks=blocks
      state.applyId=value.data.applyId;
      state.limitWay=value.data.applyType
      callback && callback()
    }

  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}


const _render=()=>{
  let objectId=props.param?.workflowTask?.workflowProc?.objectId;
  let objectType=props.param?.workflowTask?.workflowProc?.objectType;
  let procId=props.param?.workflowTask?.workflowProc?.procId;
  if(!state.blocks){
    return null
  }
  return <BreakLimits blocks={state.blocks} limitWay={state.limitWay} objectId={state.applyId} objectType={objectType} procId={procId} readOnly={props.readOnly}/>

}
</script>
<style lang="less">
</style>
