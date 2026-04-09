<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeEquipHisList from './His/ContractAssetChangeEquipHisList';
import ContractAssetChangeEquipList from './List/ContractAssetChangeEquipList';

const props = defineProps(['contractApplyId', 'newContractApplyId', 'readOnly', 'baseInfoRef']);

const equipHisRef = ref();

const equipRef = ref();

const render = () => {
  return (
    <div class="contractAssetChangeEquipListInfo">
      <ContractAssetChangeEquipHisList ref={equipHisRef} baseInfoRef={props.baseInfoRef} equipRef={equipRef} contractApplyId={props.contractApplyId} />
      <ContractAssetChangeEquipList ref={equipRef} baseInfoRef={props.baseInfoRef} equipHisRef={equipHisRef} readOnly={props.readOnly} newContractApplyId={props.newContractApplyId} contractApplyId={props.contractApplyId}/>
    </div>
  )
}

defineExpose({
  equipRef,
  equipHisRef
})

</script>
