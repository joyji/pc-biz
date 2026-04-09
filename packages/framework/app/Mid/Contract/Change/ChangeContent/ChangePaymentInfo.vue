<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;
const props = defineProps(['contractApplyId','readOnly','compareL','compareR','compareId','showDiff']);


const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  let data = _this.voInfo.getData();
  let invoiceRequirementLotDict = _this.voInfo.getDictItems("invoiceRequirementLot");
  let invoiceRequirementSequeDict = _this.voInfo.getDictItems("invoiceRequirementSeque");
  let invoiceRequirementScaleDict = _this.voInfo.getDictItems("invoiceRequirementScale");
  let acceptanceRequirementLotDict = _this.voInfo.getDictItems(
    "acceptanceRequirementLot"
  );
  let acceptanceRequirementSequenceDict = _this.voInfo.getDictItems(
    "acceptanceRequirementSequence"
  );

  const productId = _this.voInfo.getValue('productId');

  const extraReadOnly = props.readOnly || productId === 'JRCP2025010019';

  _this.voInfo.setItemTemplate("invoiceRequire", (text, record, index) => {
    return (
      <div style={{ display: "flex", whiteSpace: "nowrap", alignItems: "center" ,width:'100%'}}>
        第 &nbsp;{" "}
        <Select
          options={invoiceRequirementLotDict}
          value={data.invoiceRequirementLot}
          showDefault={false}
          readOnly={extraReadOnly}
        />
        &nbsp;<span>笔 付款</span>&nbsp;{" "}
        <Select
          options={invoiceRequirementSequeDict}
          value={data.invoiceRequirementSeque}
          readOnly={extraReadOnly}
        />
        &nbsp;&nbsp;收到 &nbsp;{" "}
        <Select
          options={invoiceRequirementScaleDict}
          value={data.invoiceRequirementScale}
          readOnly={extraReadOnly}
        />
      </div>
    );
  });
  _this.voInfo.setItemTemplate("acceptanceRequirement", (text, record, index) => {
    return (
      <div style={{ display: "flex", whiteSpace: "nowrap", alignItems: "center",width:'100%' }}>
        第 &nbsp;{" "}
        <Select
          options={acceptanceRequirementLotDict}
          value={data.acceptanceRequirementLot}
          readOnly={extraReadOnly}
        />
        &nbsp;<span>笔 付款</span>&nbsp;{" "}
        <Select
          options={acceptanceRequirementSequenceDict}
          value={data.acceptanceRequirementSequence}
          readOnly={extraReadOnly}
        />
        &nbsp;&nbsp;验货
      </div>
    );
  });
};

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemLabelItemWidth("vatInvoiceCopyAmt", "350px");
};

const refresh = () =>{
  return _this.voInfo.refresh()
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-PaymentExtra"
      dataReady={dataReady}
      formReady={formReady}
      params={{contractApplyId: props.contractApplyId}}
      reading={props.readOnly}
      contextPath="mid"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
    />
  );
};
defineExpose({
  refresh
});
</script>
<style lang="less"></style>
