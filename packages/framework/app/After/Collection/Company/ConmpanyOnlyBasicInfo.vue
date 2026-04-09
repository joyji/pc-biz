<template>
  <component :is="_renderConmpanyBasicInfo"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

_this.roId = props.param.id;

_this.only = true;
const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue("id", _this.roId);
}


const saveConmpanyBasicInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error('必输项未填写，请检查！');
    } else {
      _this.voInfo.refresh();
      const { companyRecordRefresh } = props.param
      companyRecordRefresh();
    }
  });

};
const _renderConmpanyBasicInfo = () => {
  return (
    <DetailInfo
      dataFormId="collection-CompanyInfo"
      dataReady={dataReady}
      reading={_this.only}
      contextPath="after"
      params={{ id: _this.roId }}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveConmpanyBasicInfo,
});
</script>
