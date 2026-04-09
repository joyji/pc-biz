<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['contractApplyId', 'afterFundListRef']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const dataReady = () => {
  _this.voInfo.setColumnWidth(['capitalDirection', 'settleMode', 'isBehalf'], '80px');
  _this.voInfo.setColumnWidth(['seqNo'], '40px');
  _this.voInfo.setColumnWidth(['oppositeBankNo', 'oppositeProvince', 'oppositeCity','oppositeBankType'], '90px');
}

const onBeforeRenderData = (d) => {
  // 调用 变更后租金计划的 setHighlight 函数
  props?.afterFundListRef?.value?.setHighlight(d);
}

const render = () => {
  return (
    <div style="overflow-y:auto; max-height: 290px;">
      <DataTable
        dataFormId="assetchange-ContractAssetChangeBeforeFundList"
        formReady={formReady}
        dataReady={dataReady}
        onBeforeRenderData={onBeforeRenderData}
        contextPath="after"
        pageSize={0}
        scroll={{y:240}}
        hiddenSerial={true}
        params={{contractApplyId: props.contractApplyId}}
      />
    </div>
  )
}

defineExpose({
  _this
})

</script>
