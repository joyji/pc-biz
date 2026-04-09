<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">


const props = defineProps(['preId','suppId','closeModal'])
const _this = getCurrentInstance().proxy;

_this.LinkedTemplate = {
  code: "custId",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickName(record)}>{text}</a>
    )
  }
}


const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
  _this.volist.setColumnTemplate('suppAccessNo', (text, record, i) => {
    return (<a onClick={() => suppAccessNoOpen(text, record, i)}>{text}</a>)
  })
  _this.volist.setColumnTemplate('suppName', (text, record, i) => {
    return (<a onClick={() => suppNameOpen(text, record, i)}>{text}</a>)
  })
}

const suppNameOpen =(text, record, i) =>{
  _this.$flexTabs.open(record.suppName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    custId:record.suppCode,
    id :props.suppId,
    relationId:record.enterpriseId,
    custName:record.suppName,
    readOnly : true
  })
  props.closeModal&&props.closeModal()
}

const suppAccessNoOpen =(text, record, i) =>{
  if (record.flowName === '合作签约'){
    _this.$flexTabs.open('合作签约详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam,
        hfButtonFlag: true
      },
      contextPath: 'Cust',
      preId: props.preId
    });
  }else{
    _this.$flexTabs.open('供应商准入详情', 'Common/Workflow/TaskProcess/HistTaskPage', {
      record: {
        taskId: record.taskId,
        procInstId: record.procInstId,
        procDefId: record.procDefId,
        pageParam: record.pageParam,
        hfButtonFlag: true
      },
      contextPath: 'Cust',
      preId: props.preId
    });
  }
  props.closeModal&&props.closeModal()
}

const clickName = (row) => {
  const custName = row.custName ? row.custName : langData.base.app.customer.corporateCustomers;
    _this.$flexTabs.open(langData.base.app.customer.black.customerName.replace('{name}', custName), 'System/Test/LinkEditCustInfo', {
      custId: row.custId,
    });
}



const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="supplier-SupplierAccessHistoryList"
        formReady={formReady}
        contextPath={'cust'}
        params={{suppId: props.suppId}}
        operationFunction={_this.LinkedTemplate}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
