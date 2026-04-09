<template>
  <component :is="_renderBaseInfo"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";


let _this  = getCurrentInstance().proxy;
const props = defineProps(['contractApplyId','readOnly','compareL','compareR','compareId','showDiff','setBaseInfo']);

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  props.setBaseInfo&&props.setBaseInfo(_this.voInfo.getData())
};

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  let bigDict = _this.voInfo.getDictItems('bizDirectionBig');
  _this.voInfo.setItemDict('bizDirectionBig',()=>{
    return bigDict.filter(item => ['01', '02'].contains(item.code));
  })
};

const refresh = () =>{
  return _this.voInfo.refresh()
}

const getBizType = () => {
  return _this.voInfo.getValue("bizType");
};

const getBizDirectionBig = () => {
  return _this.voInfo.getValue("bizDirectionBig");
};

const _renderBaseInfo = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-BaseInfo"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="mid"
      params={{ contractApplyId: _this.contractApplyId }}
      reading={props.readOnly}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
    />
  );
};
defineExpose({
  refresh,
  getBizType,
  getBizDirectionBig,
});
</script>
<style lang="less"></style>
