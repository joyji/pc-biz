<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractDocumentList from './Document/ContractDocumentList.vue';
import ContractDocumentSingleList from './Document/ContractDocumentSingleList.vue';


const props = defineProps(['param'])


const render = () => {
  return (<div>
        <Fieldset legend="待撤销合同文件清单" showArrow={false}>
          <ContractDocumentList contractId={props.param.contractId} taskDefKey={props.param.workflowTask.taskDefKey} />
        </Fieldset>
        <Fieldset legend="待撤销单方文件清单" showArrow={false}>
          <ContractDocumentSingleList contractId={props.param.contractId}
                                      taskDefKey={props.param.workflowTask.taskDefKey} signStatus='SIGNING,SIGN_COMPLETE,RECALLING,CANCELED'/>
        </Fieldset>
      </div>
  );
}

</script>

<style lang="less">

</style>
