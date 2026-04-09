<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeBeforeConInfo from './ConInfo/ContractAssetChangeBeforeConInfo';
import ContractAssetChangeAfterConInfo from './ConInfo/ContractAssetChangeAfterConInfo';

const props = defineProps(['contractApplyId', 'newContractApplyId', 'readOnly']);

const contractAssetChangeAfterConInfoRef = ref(); // 变更后商务条款

const render = () => {
  return (
    <div class="contractAssetChangeConInfo">
      <Row>
        <Col span={12} class={'colLeft'}>
            <div class="rTitle">变更前商务条款</div>
            <ContractAssetChangeBeforeConInfo contractApplyId={props.contractApplyId} />
          </Col>
          <Col span={12} class={'colRight'}>
            <div class="rTitle">变更后商务条款</div>
            <ContractAssetChangeAfterConInfo readOnly={props.readOnly} ref={contractAssetChangeAfterConInfoRef} newContractApplyId={props.newContractApplyId} />
          </Col>
      </Row>
    </div>
  )
}

defineExpose({
  contractAssetChangeAfterConInfoRef
})

</script>

<style lang='less'>
.contractAssetChangeConInfo {
  .colLeft {
    border-width: 1px;
    border-color: #F2F3F5;
    border-style: solid;
    margin-top: 10px;
  }
  .colRight {
    border-width: 1px;
    border-color: #F2F3F5;
    border-style: solid;
    border-left-color: transparent;
    margin-top: 10px;
  }
}
</style>
