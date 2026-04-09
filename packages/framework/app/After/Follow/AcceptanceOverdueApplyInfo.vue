<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import AcceptanceOverdueInfo from "./AcceptanceOverdueInfo.vue";

let _this  = getCurrentInstance().proxy
import { reactive } from "vue";

const props = defineProps({
  param: Object,
  readOnly: Boolean,
  getSubRegionComponent:Function
})


const acceptanceOverdueInfoRef = ref('')

onMounted(() => {
})

const saveData = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        Promise.allSettled(
            [acceptanceOverdueInfoRef.value.saveData()]
        ).then(res=>{
          if(res.some(i=>i.status==='rejected')){
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              const data = res.filter(item => item.status === 'rejected');
              reject(data[0].reason)
            })
          }else{
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              resolve()
            })
          }
        })
      } else {
        _this.$Message.error('操作异常，请稍后重试');
      }
    })
  })
}

const saveWithoutValidate = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        Promise.allSettled(
            [acceptanceOverdueInfoRef.value.saveWithoutValidate()]
        ).then(res=>{
          if(res.some(i=>i.status==='rejected')){
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              const data = res.filter(item => item.status === 'rejected');
              reject(data[0].reason)
            })
          }else{
            _this.$rest.post('/follow/unLock',{
              contractId:props.param.contractId}
            ).then(()=>{
              resolve()
            })
          }
        })
      } else {
        _this.$Message.error('操作异常，请稍后重试');
      }
    })
  })
}

const render = () => {
  return (
    <div>
      <Fieldset legend="基本信息"  showArrow={false}>
        <AcceptanceOverdueInfo followId={props.param.followId} contractId={props.param.contractId} ref={acceptanceOverdueInfoRef} readOnly={props.readOnly}/>
      </Fieldset>
    </div>
  );
}
defineExpose({
  saveData,
  saveWithoutValidate,
})
</script>

<style lang="less"> 

</style>
