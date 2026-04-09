<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
const props = defineProps({
  readOnly: String,
  suppAccessId: String,
  getValue:Function
})
const _this = getCurrentInstance().proxy;
_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemSuffix('suppName', () => {
    // return <DataTablePicker dataFormId="credit-CustCreditPicker" pageSize={10}
    //                         title="选择客户" onOk={(e, row) => {
    //     row && voinfo.setData({
    //       suppId: row.custId,
    //       suppName: row.custName,
    //       suppType: row.custType,
    //       idType: row.certType,
    //       idNo: row.certId
    //     });
    //   }}/>;
    voinfo.setData({
      suppId: '123456',
      suppName: '供应商1',
      suppType: '123',
      idType: '123124',
      idNo: '12342'
    });
    });
}


const setItemRequiredByCode = (code,value) => {
  _this.voinfo.setItemRequired(code, value);
}

const saveInfo = () => {
  const isCreditShare = props.getValue("isCreditShare");
  return _this.voinfo.saveData(null,{
    isCreditShare
  })
}

const saveWithoutValidate = () => {
  const isCreditShare = props.getValue("isCreditShare");
  return _this.voinfo.saveData(null,{
    isCreditShare
  })
}

const refresh = () => {
  _this.voinfo.refresh()
}



const render = () => {
  return (
      <DetailInfo
          dataFormId="supplier-SupplierCreditInfo"
          params={{suppAccessId: props.suppAccessId}}
          formReady={formReady}
          contextPath={'cust'}
          saveMessageEnable={false}
          reading={_this.roReadOnly}
      />
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate,
  setItemRequiredByCode
})
</script>
<style lang="less">

</style>
