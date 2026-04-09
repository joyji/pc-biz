<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractSignList from './ContractSignList.vue';

const props = defineProps({})

const render = () => {
  return (<Tabs defaultActiveKey="1" type={'line'}>
        <TabPane tab="待处理" key="1">
          <ContractSignList approveStatus='Presubmit,Backtrack' contractApplyType='ContractSign' viewtype='todo' buttonShow='true'/>
        </TabPane>
        <TabPane tab="审批中" key="2">
          <ContractSignList approveStatus='Approving' contractApplyType='ContractSign'  buttonShow='false'/>
        </TabPane>
        <TabPane tab="全部任务" key="3">
          <ContractSignList approveStatus='Presubmit,Approving,Finished,Backtrack,Reject,Abolished' contractApplyType='ContractSign' buttonShow='false'/>
        </TabPane>
      </Tabs>);
}
</script>

<style lang="less"> 

</style>
