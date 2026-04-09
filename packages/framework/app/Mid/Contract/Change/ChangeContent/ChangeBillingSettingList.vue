<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { DataTablePicker } from '@amix/components';

const props = defineProps(['contractApplyId','originalContractApplyId','readOnly','dataReady','isChange','compareL','compareR','compareId','showDiff','isCompare'])
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate('invoiceContent',(text,record,index)=>{
    let {invoiceContentSelect,invoiceContent} = record;
    if(invoiceContent == null || invoiceContent == 'null' || invoiceContentSelect == null || invoiceContentSelect == 'null'){
      return <div></div>;
    }
    let options = Object.keys(invoiceContentSelect).map(item=>{
      return {code:item,name:invoiceContentSelect[item]}
    })
    return <Select
        options={options}
        readOnly={options.length===1 || props.readOnly}
        onChange={(value)=>record['invoiceContent']=value}
        value={invoiceContent}
        showDefault={false}
    />
  })
  _this.volist.setColumnTemplate('invoiceRemark',(text,record,index)=>{
    let {invoiceRemarkSelect,invoiceRemark} = record;
    if(invoiceRemark == null || invoiceRemark == 'null' || invoiceRemarkSelect == null || invoiceRemarkSelect == 'null'){
      return <div></div>;
    }
    let options = Object.keys(invoiceRemarkSelect).map(item=>{
      return {code:item,name:invoiceRemarkSelect[item]}
    })
    return <Select
        options={options}
        onChange={(value)=>record['invoiceRemark']=value}
        readOnly={options.length===1 || props.readOnly}
        value={invoiceRemark}
        showDefault={false}
    />
  })
};

const dataReady = (volist) => {
  _this.volist = volist;
  if(props.showDiff) {
    _this.volist.getData().forEach(record => {
      if (record.operateType === 'add'){
        _this.volist.setRowClass(record.detailId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      _this.volist.setRowClass(record.detailId, 'ro-table-diff-delete')

    })
  }
}

const saveInvoiceList = (cb) => {
  return _this.volist.saveData();
}
const setInvoiceList = (invoiceList) =>{
  _this.volist.setData(invoiceList)

}
const refresh = () =>{
  _this.volist.refresh()
}

const render = () => {
  return (<DataTable
      dataFormId="contractissue-ContractBillingSettingList"
      dataReady={dataReady}
      formReady={formReady}
      pageSize={props.isCompare ? 0:10}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      contextPath="mid"
      majorKey="detailId"
      reading={true}
      params={{
        contractApplyId: props.contractApplyId,
        originalContractApplyId: props.originalContractApplyId,
        isChange: props.isChange
      }}
  />)
}
defineExpose(({
  saveInvoiceList,
  setInvoiceList,
  refresh
}))
</script>
<style lang="less">

</style>
