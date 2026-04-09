<template>
  <component :is="renderCreditInfoAdd"/>
</template>
<script lang="jsx" setup>
import {DataTablePicker, DetailInfo, Message} from "@amix/components";


let _this  = getCurrentInstance().proxy
const formReady = (formInfo) => {
  _this.formInfo = formInfo;

  _this.formInfo.setReadingMode('certType', true);
  _this.formInfo.setReadingMode('certId', true);
  _this.formInfo.setItemSuffix('custName', () => {
    return (
        <DataTablePicker
            dataFormId="customer-IndividualCustomerList"
            pageSize={10}
            title={langData.base.appframe.showCase.pleaseSelectCustomer}
            onOk={(e, row) => {
              if (row) {
                _this.formInfo.setValue('custId', row.custId);
                _this.formInfo.setValue('custName', row.custName);
                _this.formInfo.setValue('certType', row.certType);
                _this.formInfo.setValue('certId', row.certId);
              }
            }}
        />
    );
  });
};

const addSave = (cb) => {
  _this.formInfo.saveData((err, values) => {
    if (err) {
      Message.info(langData.base.appframe.showCase.saveFailed + err + "!");
    } else {
      _this.$refresh();
    }
    cb(err, values);
  });
};
const renderCreditInfoAdd = () => {
  return (
      <div>
        <DetailInfo
            labelWidth={"85px"}
            dataFormId="demo-WKFLCreditAdd"
            formReady={formReady}
        />
      </div>
  )
}
</script>
