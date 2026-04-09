<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { openCustDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'contractApplyId', 'guaranteeRef']);

const formReady = (voList) => {
  _this.voList = voList;
  // 担保人名称 guarantorName
  _this.voList.setColumnTemplate('guarantorName', (text, record, i) => {
    return <a onClick={() => toCustName(record)}>{text}</a>;
  });
}

const dataReady = () => {
  props?.guaranteeRef?.value?.showHighlight();
}

const toCustName = (record) => {
  openCustDetailPage(_this, record.guarantorId, true);
}

const render = () => {
  return (
    <Fieldset legend={"原担保信息"} showArrow={true}>
      <DataTable
        dataFormId="assetchange-ContractAssetChangeGuaranteeMethodHisList"
        params={{contractApplyId: props.contractApplyId}}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
      />
    </Fieldset>
  )
}

defineExpose({
  _this
})
</script>
