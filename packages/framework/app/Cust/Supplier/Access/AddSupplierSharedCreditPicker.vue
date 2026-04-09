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
const props = defineProps(["suppAccessId","suppSharedId","readOnly"])
const _this = getCurrentInstance().proxy;

_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setValue('suppAccessId',props.suppAccessId)
  const suppSharedId = props.suppSharedId;
  if (!suppSharedId){
    _this.voinfo.setItemSuffix('suppName', () => {
      return <DataTablePicker dataFormId="supplier-SelectSupplierList" pageSize={10}
                              title="请选择供应商" onOk={(e, row) => {
        row && voinfo.setData({
          suppId: row.suppId,
          suppName: row.suppName,
          suppCode: row.suppCode,
          suppType: row.suppType,
          idType: row.idType,
          idNo: row.idNo,
          legalName: row.legalName,
          legalIdType: row.legalIdType,
          legalIdNo: row.legalIdNo,
          legalCellphoneNo: row.legalCellphoneNo,
          regAddressDetail: row.regAddressDetail,
        });
      }}/>;
    });
  }
}

const saveInfo = (cb) => {
  const suppId = _this.voinfo.getValue('suppId');
  _this.voinfo.validate(error => {
    if (!error) {
      if (!props.suppSharedId){
        _this.voinfo.invoke('isExistsAccess',{suppId}).then(res => {
          if (res === true){
            _this.$Modal.confirm({
              title: '确认操作',
              content: '该客户已经存在准入记录，请确认是否将该客户加入共享额度？',
              onOk: () => {
                return _this.voinfo.saveData((err, value) => {
                  cb && cb(err, value);
                });
              }
            })
          }else {
            return _this.voinfo.saveData((err, value) => {
              cb && cb(err, value);
            });
          }
        })
      }else {
        return _this.voinfo.saveData((err, value) => {
          cb && cb(err, value);
        });
      }
    }
  });
}


const render = () => {
  return (
      <DetailInfo
          dataFormId="supplier-AddSupplierSharedCreditPicker"
          params={{suppSharedId: props.suppSharedId}}
          formReady={formReady}
          disabledContainer={true}
          contextPath={'cust'}
          reading={_this.roReadOnly}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="less">

</style>
