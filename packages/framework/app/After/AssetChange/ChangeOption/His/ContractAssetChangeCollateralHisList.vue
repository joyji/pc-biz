<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { openCustDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'contractApplyId', 'collateralRef']);

const formReady = (voList) => {
  _this.voList = voList;
  // 抵质押人 mortgagor
  _this.voList.setColumnTemplate('mortgagor', (text, record, i) => {
    return <a onClick={() => toCustName(record)}>{text}</a>;
  });

  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return <a onClick={() => downLoadFile(text, record, i)}>{text}</a>;
  });
}

const dataReady = () => {
  props?.collateralRef?.value?.showHighlight();
}

const toCustName = (record) => {
  openCustDetailPage(_this, record.mortgagorId, true);
}

// 下载中登财产要素文件
const downLoadFile=(text, record, i)=>{
     _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,undefined,undefined,undefined,'config');
}

const render = () => {
  return (
    <Fieldset legend={"原抵质押物信息"} showArrow={true}>
      <DataTable
        dataFormId="assetchange-ContractAssetChangeCollateralHisList"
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
