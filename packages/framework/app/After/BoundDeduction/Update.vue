<template>
  <component :is='_renderupdate'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";


const _this = getCurrentInstance().proxy;

const props = defineProps({
  rentBackDetailId: String,
  row: Object,
  refresh: Function
});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setData({ ...props.row });
}

const formReady = async (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemOnChange('backInterest', (text, record) => {
    if (text === undefined || text === null) {
      _this.voInfo.setValue('backInterest', 0);
    }
    const backInterest = _this.voInfo.getData().backInterest;
    const backPrincipal = _this.voInfo.getData().backPrincipal;
    const backRent = parseFloat(backInterest) + parseFloat(backPrincipal);
    _this.voInfo.setValue("backRent", backRent);
  });

  _this.voInfo.setItemOnChange('backPrincipal', (text, record) => {
    if (text === undefined || text === null) {
      _this.voInfo.setValue('backPrincipal', 0);
    }
    const backInterest = _this.voInfo.getData().backInterest;
    const backPrincipal = _this.voInfo.getData().backPrincipal;
    const backRent = parseFloat(backInterest) + parseFloat(backPrincipal);
    _this.voInfo.setValue("backRent", backRent);
  });
}

const getData = () => {
  return _this.voInfo.getData()
}

const _renderupdate = () => {
  return (
    <DetailInfo
      dataFormId="bounddeduction-updateCurrentRentBackDetail"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ rentBackDetailId: props.rentBackDetailId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData
})
</script>
