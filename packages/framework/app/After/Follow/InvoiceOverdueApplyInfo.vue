<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import InvoiceOverdueInfo from "./InvoiceOverdueInfo.vue";

let _this  = getCurrentInstance().proxy
import { reactive } from "vue";

const props = defineProps(['param','readOnly'])
const state = reactive({})

const invoiceOverdueInfoRef = ref('')

onMounted(() => {})

const saveData = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/follow/tryLock',{
      contractId:props.param.contractId}
    ).then(res=>{
      if(res.code='00000000' && res.data){
        Promise.allSettled(
            [invoiceOverdueInfoRef.value.saveData()]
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
            [invoiceOverdueInfoRef.value.saveWithoutValidate()]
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
        <InvoiceOverdueInfo followId={props.param.followId} contractId={props.param.contractId} ref={invoiceOverdueInfoRef} readOnly={props.readOnly}/>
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
