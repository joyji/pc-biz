<template>
  <component :is="_renderCompany"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(["id"]);

const state = reactive({
  loading: false
})

_this.roId = props.id;
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemOnChange('collCompName', (value) => corpNameChange(value));

  _this.voInfo.setItemSuffix('collCompName', () => {
    return <Icon type='Icon-Form-Input-Search-Nomal' onClick={() => getQccInfo()} />
  });
};
const corpNameChange = (value) => {
  _this.voInfo.setValue("unifiedCreditCode", null);
  _this.voInfo.setValue("provinceId", null);
  _this.voInfo.setValue("cityId", null);
  _this.voInfo.setValue("setUpTime", null);
  _this.voInfo.setValue("legalPersonName", null);
  _this.voInfo.setValue("compStatus", null);
  _this.voInfo.setValue("address", null);
}
const getQccInfo = () => {
  const value = _this.voInfo.getValue("collCompName");
  if (value === null || value === undefined) {
    _this.$Message.error("请输入公司名称！");
    return;
  }
  if (!state.loading) {
    state.loading = true;
    _this.$rest.get(`/collection/company/getCorpInfoByQcc/${value}`, {}, null, 'after').then(results => {
      if (results !== null) {
        console.log(results);
        _this.voInfo.setValue("unifiedCreditCode", results.creditCode);
        _this.voInfo.setValue("provinceId", results.province);
        _this.voInfo.setValue("cityId", results.city);
        _this.voInfo.setValue("setUpTime", results.startDate);
        _this.voInfo.setValue("legalPersonName", results.operName);
        _this.voInfo.setValue("compStatus", results.status);
        _this.voInfo.setValue("address", results.address);
      }
      state.loading = false;
    }).catch((res) => {
      state.loading = false;
      _this.$Message.error(res.message);
    });
  } else {
    _this.$Message.error("正在查询中！请勿重复点击");
  }
}
const saveCompany = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed);
    } else {
      _this.$refresh();
    }
    cb(err, values);
  });
};
const _renderCompany = () => {
  return (
    <DetailInfo
      dataFormId="collection-CompanySummary"
      formReady={formReady}
      contextPath="after"
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveCompany,
});
</script>
