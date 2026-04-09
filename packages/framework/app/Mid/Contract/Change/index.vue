<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractChangeList from './ContractChangeList.vue';

const props = defineProps({param:Object})

const render = () => {
  return (<Tabs defaultActiveKey="1" type={'line'}>
        <TabPane tab="待处理" key="1">
          <ContractChangeList param={props.param} approveStatus='Presubmit,Backtrack' contractApplyType='ContractChange' viewtype='todo' buttonShow='true'/>
        </TabPane>
        <TabPane tab="审批中" key="2">
          <ContractChangeList param={props.param}approveStatus='Approving' contractApplyType='ContractChange' buttonShow='false'/>
        </TabPane>
        <TabPane tab="全部任务" key="3">
          <ContractChangeList param={props.param}approveStatus='Presubmit,Approving,Finished,Backtrack,Reject,Abolished' contractApplyType='ContractChange' buttonShow='false'/>
        </TabPane>
      </Tabs>);
}
</script>

<style lang="less"> 

</style>
