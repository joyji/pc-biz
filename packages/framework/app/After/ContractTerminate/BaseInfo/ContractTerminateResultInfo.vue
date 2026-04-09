<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'businessId', 'settlementPlanRef', 'isHistTaskPage']);

const state = reactive({
  isRefresh: false,
  writeBack: {}
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;


}

const dataReady = () => {
  // 现终止日期 terminateDate 有值时 显示撤销测算按钮
  const terminateDateV = _this.voInfo.getValue("terminateDate");
  props.settlementPlanRef?.value?.setIsShowCancel(!!terminateDateV);
  // 设置终止方案 变更项的值 待办进入的、没有进行测算的 才进行重算
  !props.isHistTaskPage && !terminateDateV && props.settlementPlanRef?.value?.setSettlementPlanV();
  const monthsInAdvance = _this.voInfo.getValue("monthsInAdvance");
  if (monthsInAdvance != null && monthsInAdvance < 1) _this.voInfo.setValue("monthsInAdvance", 1) ;
}

const handleSave = (cb) => {
  _this.voInfo.validate(error => {
    if (!error) {
      _this.voInfo.saveData((err, value) => {
        if (!err) {
          _this.voInfo.refresh();
          if (cb) {
            cb();
          }
        }
      });
    }
  });
}

// 通过改变params 达到刷新detailInfo
const detailRefresh = () => {
  state.isRefresh = !state.isRefresh;
}

const render = () => {
  return (
    <Fieldset legend={'收益指标'} showArrow={true}>
      <DetailInfo
        dataFormId="terminate-ContractTerminateResultInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ isRefresh: state.isRefresh, businessId: props.businessId }}
      />
    </Fieldset>
  )
}

defineExpose({
  handleSave,
  detailRefresh,
  _this
})
</script>
