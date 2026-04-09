<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractDocumentList from './ContractDocumentList.vue';

const props = defineProps(['param', 'readOnly', 'baseThis', 'isHistTaskPage']);

const _this = getCurrentInstance().proxy;

const documentListRef = ref();

const state = reactive({
  flag: false,
  contractId: '',
  flowId: '',
});

const baseReady = () => {
  const baseVoInfo = props.baseThis && props.baseThis?.voInfo;
  const contractIdV = baseVoInfo && baseVoInfo.getValue('contractId'); // 合同id
  const flowIdV = baseVoInfo && baseVoInfo.getValue('flowId');
  state.contractId = contractIdV;
  state.flowId = flowIdV;
  if (contractIdV) state.flag = true;
}

const tableRefresh = () => {
  documentListRef.value && documentListRef.value.tableRefresh();
}

const render = () => {
  baseReady();
  return state.flag && (
    <ContractDocumentList param={props.param} 
      baseThis={props.baseThis} 
      objectId={props.param.procId} 
      contractId={state.contractId} 
      flowId={state.flowId} 
      refresh={tableRefresh} 
      ref={documentListRef} 
      readOnly={props.readOnly}
      isHistTaskPage={props.isHistTaskPage}/>
  )
}

defineExpose({
  baseReady,
  tableRefresh
})
</script>
