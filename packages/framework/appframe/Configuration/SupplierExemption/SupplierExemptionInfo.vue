<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo, Upload} from '@amix/components';

const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
_this.childWindow = {};
const props = defineProps({
  id: {
    type: String
  },
  isModify: {
    type: Boolean
  }
})

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  const isModify = props.isModify;
  if (isModify) {
    _this.voinfo.setValueReadonly('supplierName', true);
    _this.voinfo.setValueReadonly('documentNo', true);
  }
  if (!isModify) {
    _this.voinfo.setItemSuffix('supplierName', () => {
      return (
          <DataTablePicker
              dataFormId="customer-SupplierList"
              pageSize={5}
              title={'选择供应商'}
              onOk={(e, row) => {
                row && _this.voinfo.setData({
                  supplierName: row.custName,
                  documentNo: row.idNo
                });
              }}
              contextPath={'cust'}
          />
      );
    })
  }

}

const saveData = (cb) => {
  _this.voinfo.saveData((err, values) => {
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-SupplierExemptionInfo"
        formReady={formReady}
        nospaces
        // autoScroll={true}
        params={{id: props.id}}
    />
  </div>;
}

defineExpose({saveData});

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
