<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import AddSpecialEventPicker from './AddSpecialEventPicker.vue';

const props = defineProps([])
const _this = getCurrentInstance().proxy;

_this.LinkedTemplate = {
  code: "suppAccessNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickAccessNo(record)}>{text}</a>
    )
  }
}

_this.suppNameTempalte = {
  suppName: "suppName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickSuppName(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '特殊事项',
    type: 'primary',
    permissionCode: "B40",
    selectBind: true,
    icon: 'Icon-Btn-Add-2',
    onClick: addSpecialEvent
  },{
    name: '导出',
    type: 'secondary',
    permissionCode: "B41",
    onClick: exportLimitInfo
  }
]);
_this.volist.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
  _this.volist.setColumnTemplate(_this.suppNameTempalte.suppName, _this.suppNameTempalte.cb);
  _this.volist.setColFixed(['suppAccessNo','suppName'], "left");
}


const clickSuppName = (record)=> {
  _this.$flexTabs.open(record.suppName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    custId:record.suppCode,
    id :record.suppId,
    relationId:record.enterpriseId,
    custName:record.suppName,
    readOnly : true
  })
}

const clickAccessNo = (row) => {
  _this.$flexTabs.open('供应商额度详情', 'Cust/Supplier/Limit/SupplierLimitInfo', {
    suppAccessId: row.suppAccessId,
    suppName: row.suppName,
    flowType: 'apply'
  });
}

const exportLimitInfo = () => {
  _this.volist.exportExcel(true, '供应商额度信息表' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx',undefined, 'ASYNC', undefined, undefined, 50000);
}

// const preciseQuery = () => {
//   _this.volist.exportExcel(true, '供应商额度信息表' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
// }

const addSpecialEvent = () => {
  const rows = _this.volist.getSelectedRows();
  if (rows.length > 1){
    return _this.$Message.error('只能选择一条数据');
  }
  _this.$openModal(<AddSpecialEventPicker suppId = {rows[0].suppId}/>, {
    defaultButton: true,
    title: '特殊事项',
    width: '34%',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh()
        } else {
          btn.setLoading(false)
        }
      })
    }
  });
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="supplier-LimitManagerList"
        formReady={formReady}
        autoScroll={true}
        contextPath={'cust'}
        pageSize={20}
        operationFunction={_this.LinkedTemplate}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
