<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {nextTick, onUnmounted, reactive} from 'vue';

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean,
  originalContractApplyId: String,
  isChange: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Boolean,
  isCompare:Boolean,
  ready:Function
})
const state = reactive({
  refresh:false,
})
let insThis = {}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (volist) => {
  insThis.volist = volist;
  if (!props.readOnly) {
    // insThis.volist.setColumnTemplate('invoiceCustName',(text,record,index)=>{
    //   return (
    //       <div class={'ro-table-editableCell'}>
    //         <div class={`ro-data-table-td-required ro-data-table-td-com`}>
    //       <Input
    //           value={record.invoiceCustName}
    //           suffix={<DataTablePicker
    //                   dataFormId="cust-CustomerInfo"
    //                   contextPath="cust"
    //                   pageSize={5}
    //                   title={'请选择客户'}
    //                   onOk={(e, row) => {
    //                     if(row){
    //                       record.invoiceCustId = row.id
    //                       record.invoiceCustName = row.custName
    //                       record.taxQualification = row.taxQualification
    //                       record.taxNo = row.taxNo
    //                       record.invoiceAddress = row.invoiceAddress
    //                       record.invoiceTelephone = row.invoiceTelephone
    //                       record.invoiceAccount = row.bankAccountNo
    //                       record.invoiceBank = row.openingBank
    //                     }
    //                     }}
    //                   />}
    //   >
    //       </Input></div></div>)
    // })
  }
  
  insThis.volist.setColumnTemplate('invoiceContent',(text,record,index)=>{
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
  insThis.volist.setColumnTemplate('invoiceRemark',(text,record,index)=>{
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

const dataReady = (voinfo) => {
  insThis.volist = voinfo;
  props.ready&&props.ready()
  if(props.showDiff) {
    insThis.volist.getData().forEach(record => {
      if (record.operateType === 'add'){
        insThis.volist.setRowClass(record.fundType, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete'){
        insThis.volist.setRowClass(record.fundType, 'ro-table-diff-delete')
      }
    })
  }
}

const saveInvoiceList = (cb) => {

  return new Promise((resolve,reject)=>{
    insThis.volist.saveData().then(res=>{
      resolve()
    }).catch(e=>{
      if(e==='校验不通过'){
        reject('开票信息存在必输项未输入')
      }else{
        reject(e)
      }
    })
  })
}
const validateInvoiceList = (cb) => {
  return new Promise((resolve, reject) => {
    resolve()
  })
}

const setInvoiceList = (invoiceList) =>{
  console.log(invoiceList);
  insThis.volist.setData(invoiceList)

}
const refresh = () =>{
  state.refresh = true;
  nextTick(()=>{
    state.refresh = false
  })
}

const render = () => {
  if(state.refresh){
    return null
  }
  return (<DataTable
      dataFormId="contractissue-ContractBillingSettingList"
      dataReady={dataReady}
      formReady={formReady}
      editMode={!props.readOnly}
      contextPath="mid"
      reading={props.readOnly}
      saveMessageEnable={false}
      params={{
        contractApplyId: props.contractApplyId,
        originalContractApplyId: props.originalContractApplyId,
        isChange: props.isChange
      }}
      majorKey="fundType"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      pageSize={props.isCompare ? 0:10}
  />)
}
defineExpose(({
  saveInvoiceList,
  validateInvoiceList,
  setInvoiceList,
  refresh,
}))
</script>
<style lang="less">

</style>
