<template>
  <component :is="_renderConmpanyBasicInfo"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

_this.roId = props.param.id;
const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue("id", _this.roId);
  _this.voInfo.addButton([
    {
      selectBind: true,
      name: "保存",
      type: "primary",
      onClick: saveConmpanyBasicInfo,
    },
  ]);
  _this.voInfo.addValidate('timeChange', (value, object) => {
    return new Promise((resolve, reject) => {
      const setUpTime = _this.voInfo.getValue("setUpTime");
      if (value <= setUpTime && value) {
        resolve({
          passed: false,
          message: '营业许可证到期日不能小于等于成立时间！'
        })
      } else {
        resolve({ passed: true })
      }
    })
  });

  _this.voInfo.addValidate('dateChange', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value && Date.parse(value) > new Date().getTime()) {
        resolve({
          passed: false,
          message: '日期选择不可大于当天日期！'
        })
      } else {
        resolve({ passed: true })
      }
    })
  });

  _this.voInfo.setItemSuffix('corpName', () => {
    return <Icon type='Icon-Form-Input-Search-Nomal' onClick={() => getQccInfo()} />
  });
};

const getQccInfo = () => {
  const { openLoading, closeLoading } = props.param
  const value = _this.voInfo.getValue("corpName");
  if (value === null || value === undefined) {
    _this.$Message.error("请输入公司名称！");
    return;
  }
  openLoading();
  _this.$rest.get(`/collection/company/getCorpInfoByQcc/${value}`, {}, null, 'after').then(results => {

    if (results !== null && results !== "") {
      console.log(results);
      // _this.voInfo.setValue("unifiedCreditCode", results.creditCode);
      // _this.voInfo.setValue("provinceId", results.province);
      // _this.voInfo.setValue("cityId", results.city);
      // _this.voInfo.setValue("setUpTime", results.startDate);
      // _this.voInfo.setValue("legalPersonName", results.operName);
      // _this.voInfo.setValue("compStatus", results.status);
      // _this.voInfo.setValue("address", results.address);

      if (!_this.voInfo.getValue("unifiedCreditCode")) {
        _this.voInfo.setValue("unifiedCreditCode", results.creditCode);
      }
      if (!_this.voInfo.getValue("provinceId")) {
        _this.voInfo.setValue("provinceId", results.provinceId);
      }
      if (!_this.voInfo.getValue("cityId")) {
        _this.voInfo.setValue("cityId", results.city);
      }
      if (!_this.voInfo.getValue("setUpTime")) {
        _this.voInfo.setValue("setUpTime", results.startDate);
      }
      if (!_this.voInfo.getValue("legalPersonName")) {
        _this.voInfo.setValue("legalPersonName", results.operName);
      }
      if (!_this.voInfo.getValue("compStatus")) {
        _this.voInfo.setValue("compStatus", results.status);
      }
      if (!_this.voInfo.getValue("address")) {
        _this.voInfo.setValue("address", results.address);
      }
      if (!_this.voInfo.getValue("licenseExpirationTime")) {
        _this.voInfo.setValue("licenseExpirationTime", results.licenseExpirationTime);
      }
      if (!_this.voInfo.getValue("businessScope")) {
        _this.voInfo.setValue("businessScope", results.scope);
      }
      if (!_this.voInfo.getValue("registeredCapital")) {
        _this.voInfo.setValue("registeredCapital", results.registCapiAmt);
      }
    } else {
      _this.$Message.error("企查查获取公司信息失败！");
    }
    closeLoading();
  }).catch((res) => {
    closeLoading();
    _this.$Message.error(res.message);
  });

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
