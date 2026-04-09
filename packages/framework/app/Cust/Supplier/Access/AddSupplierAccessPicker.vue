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
const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemSuffix('suppName', () => {
    return <DataTablePicker dataFormId="supplier-SelectSupplierList" pageSize={10}
                            title="请选择供应商" onOk={(e, row) => {
        row && voinfo.setData({
          suppId: row.suppId,
          suppName: row.suppName,
          suppType: row.suppType,
          idType: row.idType,
          idNo: row.idNo
        });
      }}/>;
    });
}

const saveInfo = (cb) => {
  const suppId = _this.voinfo.getData().suppId;
  const suppName = _this.voinfo.getData().suppName;
  const suppType = _this.voinfo.getData().suppType;
  _this.voinfo.invoke('judgeBlackListType', {suppId,suppName}).then((value) => {
      if (value !== 'Non'){
        const nameListTypeDesc = _this.voinfo.getDictItem('nameListType',value).name;
        _this.$Modal.confirm({
          title: '确认',
          content: '【' + suppName + '】' + '客户为' + nameListTypeDesc + '客户，请关注！',
          onOk: () => {
            submitAccessFlow(suppId,suppName,suppType).then((value) => {
              cb && cb(null,value);
            }).catch((e)=>{
              _this.$Message.error(e.message);
            });
          },
          onCancel: () => {

          }
        })
      }else {
        submitAccessFlow(suppId,suppName,suppType).then((value) => {
          cb && cb(null,value);
        }).catch((e)=>{
          _this.$Message.error(e.message);
        });
      }
  });
}

// 发起供应商准入流程
const submitAccessFlow = (suppId,suppName,suppType) => {
  return _this.voinfo.invoke('submitAccessFlow', {suppId,suppName,suppType})
}



const render = () => {
  return (
      <DetailInfo
          dataFormId="supplier-AddSupplierAccessPicker"
          formReady={formReady}
          reading={_this.roReadOnly}
          contextPath={'cust'}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="less">

</style>
