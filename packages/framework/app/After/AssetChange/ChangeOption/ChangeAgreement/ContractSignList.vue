<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractDocumentList from './ContractDocumentList.vue';

const props = defineProps(['param','readOnly', 'baseInfoRef', 'isHistTaskPage','changeContent']);

const _this = getCurrentInstance().proxy;

const documentListRef = ref();

const state = reactive({
  flag: false,
  contractId: '',
  flowId: '',
});

const baseReady = () => {
  const baseInfoVoInfo = props?.baseInfoRef?.value && props?.baseInfoRef?.value?._this?.voInfo;
  const contractIdV = baseInfoVoInfo && baseInfoVoInfo?.getValue('contractId'); // 合同id
  const flowIdV = baseInfoVoInfo && baseInfoVoInfo?.getValue('flowId');
  state.contractId = contractIdV;
  state.flowId = flowIdV;
  if (contractIdV) state.flag = true;
}

const tableRefresh = () => {
  documentListRef.value && documentListRef.value?.tableRefresh();
}

const render = () => {
  baseReady();
  return state.flag && (
    <ContractDocumentList baseInfoRef={props.baseInfoRef} 
      contractId={state.contractId} 
      flowId={state.flowId} 
      refresh={tableRefresh} 
      ref={documentListRef}
      param={props.param}
      changeContent={props.changeContent}
      readOnly={props.readOnly}
      isHistTaskPage={props.isHistTaskPage}/>
  )
}

defineExpose({
  baseReady,
  tableRefresh,
  documentListRef
})
</script>
