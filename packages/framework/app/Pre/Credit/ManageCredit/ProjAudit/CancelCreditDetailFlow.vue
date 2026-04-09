<template>
  <component :is="_renderCancelCreditDetailFlow"></component>
</template>

<script setup lang="jsx">

import { nextTick, reactive } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps(["param","reading"])
const state = reactive({
  options:[],
  open:false,
  manageIds:['default']
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemOnChange("cancelReason", cancelReasonOnChange);
};

const cancelReasonOnChange = (value) => {
  //判断如果包含其他就需要将说明字段置为必填
  console.log("cancelReasonOnChange", value);
  if (value) {
    const arr = value.split(",");
    if (arr.includes("05")) {
      _this.voInfo.setItemRequired("remark", true);
      return;
    }
  }
  _this.voInfo.setItemRequired("remark", false);
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemTemplate('lesseeName', (text, record, i) => {
    return <a onClick={() => toCustDetail(record)}>{text}</a>;
  });
  const cancelReason = _this.voInfo.getValue("cancelReason");
  cancelReasonOnChange(cancelReason);
};

const toCustDetail = (record)=> {
  _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :_this.voInfo.getValue('lesseeId'),
    readOnly:true
  })
}

const getData = () => {
  return _this.voInfo.getData();
}

const save = (cb) => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate((error) => {
      if (!error) {
        _this.voInfo.saveData((err, values) => {
          if (err) {
            reject(err);
          }
          resolve();
        });
      }
    });
  });
};

const _renderCancelCreditDetailFlow = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="credit-CancelCreditDetailFlow"
            params={{ObjectId:props.param.ObjectId}}
            reading={props.param.readOnly}
            formReady={formReady}
            dataReady={dataReady}
            contextPath={'pre'}
        />
      </div>
  )
}
 
defineExpose({
  save,
  getData
})
</script>
<style lang='less'>
</style>
