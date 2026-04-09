<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractCancelList from './ContractCancelList.vue';

const props = defineProps({})

const render = () => {
  return (<Tabs defaultActiveKey="1" type={'line'}>
        <TabPane tab="待处理" key="1">
          <ContractCancelList approveStatus='Presubmit,Backtrack' contractApplyType='ContractCancel' viewtype='todo' buttonShow='true'/>
        </TabPane>
        <TabPane tab="审批中" key="2">
          <ContractCancelList approveStatus='Approving' contractApplyType='ContractCancel' buttonShow='false'/>
        </TabPane>
        <TabPane tab="全部任务" key="3">
          <ContractCancelList approveStatus='Presubmit,Approving,Finished,Backtrack,Reject,Abolished' contractApplyType='ContractCancel' buttonShow='false'/>
        </TabPane>
      </Tabs>);
}
</script>

<style lang="less"> 

</style>
