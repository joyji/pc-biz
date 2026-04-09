<template>
  <!-- <component :is='render'></component> -->
</template>

<script setup lang="jsx">
import PaymentFlowDoc from "./PaymentFlowDoc.vue";
import PaymentFlowInfo from "./PaymentFlowInfo.vue";

const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
});

const saveInfo = () =>{
  return new Promise((resolve, reject) => {
       _this.paymentFlowInfo.saveAll().then(data => {
           resolve(data)
       }).catch(err => {
           reject(err)
       });
  })
}

const render = ()=> {
  const tabsOptions = [{
    tab: '付款信息',
    key: 'PaymentInfo',
    content: <PaymentFlowInfo 
     ref={instance => _this.paymentFlowInfo = instance}
    actionId = {props.param.actionId} 
    applyId = {props.param.applyId}
    taskDefKey={props.param.workflowTask.taskDefKey}
    />
  }, {
    tab: '附件',
    key: 'file',
    content: <PaymentFlowDoc
      applyId = {props.param.applyId}
    />
  }];
  return <Tabs options={tabsOptions}  forceRender={true} forceUpdate={true} type='line'/>;
}
defineExpose({
  // 暴露方法供父组件调用
  saveInfo
})
</script>
<style lang='less'>

</style>
