<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import InvoiceRelaContractEquipList from './InvoiceRelaContractEquipList'
import {onUnmounted} from "vue";//引入


const props = defineProps({
  contractId: String,
  contractApplyId: String,
  invoiceId: String,
  readOnly:Boolean,
  followId:String,
  equipInvoiceListRefersh:Function
})

const _this = getCurrentInstance().proxy;
let insThis = {};
let isMini=document.body.offsetWidth<=1440 ?true:false;
//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const formReady = (volist) => {
  insThis.volist = volist;
  insThis.volist.setColumnTemplate('detailVerificationResult', (text, record, i) => {
    if(props.readOnly){
      if (text === '不通过') {
        return <a onClick={() => clickCheckResult(record)}>{<span style={{color: '#F53F3F'}}>{text}</span>}</a>
      } else {
        return <a onClick={() => clickCheckResult(record)}>{<span style={{color: '#00B42A'}}>{text}</span>}</a>
      }
    } else {
      if (text === '不通过') {
        return <div>
          <span style={{color: '#F53F3F'}}>{text}</span>
          <Icon onClick={() => clickCheckResult(record)} type={'gy-edit'}></Icon>
        </div>
      } else {
        return <div>
          <span style={{color: '#00B42A'}}>{text}</span>
          <Icon onClick={() => clickCheckResult(record)} type={'gy-edit'}></Icon>
        </div>
      }
    }
  })
    insThis.volist.setColumnWidth(['verificationResultDesc'],'120px');
}

const clickCheckResult = (record) => {
  _this.$openModal(<InvoiceRelaContractEquipList
          followId={props.followId}
          invoiceDetailId={record.invoiceDetailId}
          invoiceId={props.invoiceId}
          contractId={props.contractId}
          readOnly={props.readOnly}
          contractApplyId={props.contractApplyId}
          maxRelaCount={record.quantity}/>,
      {
        title: props.readOnly && record.total > 0 ? '关联合同租赁物' :'编辑关联合同租赁物',
        width: '80%',
        defaultButton: false,
        onCancel:() => {
          tableRefresh();
        }
      });
}

const tableRefresh = () =>{
  insThis.volist.refresh();
  props.equipInvoiceListRefersh && props.equipInvoiceListRefersh()
}

const render = () => {
  //大屏最多展示6行，超过6行，在区域内滚动。小屏幕最多展示3行。
  let scrollY=isMini?133:232;
  return <div class="pnl-follow-ContractInvoiceDetailList" style={{maxHeight:scrollY+'px',overflowY:'scroll'}}>
   <DataTable
      dataFormId="follow-ContractInvoiceDetailList"
      formReady={formReady}
      contextPath="after"
      closeSelection={true}
      disableAutoScroll={true}
      pageSize={0}
      params={{
        contractId: props.contractId,
        invoiceId: props.invoiceId,
        followId:props.followId
      }}
      enableTotal
  />
</div>;
}
</script>
<style lang='less'>

</style>
