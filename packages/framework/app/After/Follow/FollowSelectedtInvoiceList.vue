<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import InvoiceVerificationInfo from "./InvoiceVerificationInfo.vue";

const props = defineProps({
  contractId: String,
  contractApplyId: String,
  followId: String,
  refreshInvoiceList:Function,
  readOnly: Boolean,
  taskDefKey: String,
  objectId: String,
  objectType: String,
  fileRefresh:Function,
  refreshSelectedtInvoiceList:Function
})
const _this = getCurrentInstance().proxy;
import { useAppStore } from '@/stores/app'
const store = useAppStore()

const activeTabId = store.activeTabId

_this.invoiceNoFunction = {
  code: "invoiceNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickInvoiceNo(record)}>{text}</a>
    )
  }
}

const formReady = (volist) => {
  _this.volist = volist;
  if(!props.readOnly &&  props.taskDefKey == 'FollowMattersFlow_01'){
    _this.volist.addButton([{
      name: '退回至待选发票',
      type: 'primary',
      selectBind: true,
      onClick: deletedSelectedInvoice
    },{
      name: '上传发票',
      type: 'primary',
      onClick: addInvoice
    }]);
  }
  _this.volist.setColumnTemplate(_this.invoiceNoFunction.code, _this.invoiceNoFunction.cb);

  _this.volist.setColumnTemplate('verificationResult', (text, record, i) => {
    if (text === '不通过') {
      return <span style={{color: '#F53F3F'}}>{text}</span>
    } else {
      return <span style={{color: '#00B42A'}}>{text}</span>
    }
  })
}

const clickInvoiceNo = (row) => {
  let invoiceList = new Array();
  invoiceList.push({invoiceId:row.invoiceId,invoiceNo:row.invoiceNo});
  _this.volist.getData().forEach(record => {
    if (record.invoiceId !== row.invoiceId){
      invoiceList.push({invoiceId:record.invoiceId,invoiceNo:record.invoiceNo})
    }
  })
  _this.$openModal(<InvoiceVerificationInfo invoiceList={invoiceList} followId={props.followId} contractId={props.contractId} contractApplyId={props.contractApplyId} readOnly = {props.readOnly}/>, {
    title: '发票核验详情',
    width:'96%',
    defaultButton: false,
    className:'invoiceModal',
    top:'20px',
    getContainer: () => document.getElementById(activeTabId),
    onCancel:() => {
      props.refreshSelectedtInvoiceList && props.refreshSelectedtInvoiceList();
    },
  });
}

const addInvoice = () => {
  _this.$rest.post(`/invoice/getInvoiceServiceAddress`,{contractId:props.contractId},undefined,"mid").then(res=>{
    if(res.code='00000000' && res.data){
      window.open(res.data);
    } else {
      _this.$Message.error('系统异常，请稍后重试！')
    }
  }).catch(e=>{
    _this.$Message.error('系统异常，请稍后重试！')
  })
}

const deletedSelectedInvoice = () => {
  const rows = _this.volist.getSelectedRows();
  const invoiceIds = rows.map(it=>it.invoiceId);
  _this.$rest.post("/follow/deletedSelectedInvoice", {
    'invoiceIdList': invoiceIds,
    'contractId': props.contractId,
    'contractApplyId': props.contractApplyId,
    'followId': props.followId
  }, null, 'after').then(result => {
    _this.$Message.success('退回成功');
    _this.volist.refresh();
    props.refreshInvoiceList && props.refreshInvoiceList();
    props.fileRefresh&&props.fileRefresh()
  }).catch(e => {
  });
}

const refreshSelectedtInvoiceList = () => {
  _this.volist.refresh();
}

const render = () => {
  return <DataTable
      dataFormId="follow-FollowSelectedtInvoiceList"
      formReady={formReady}
      contextPath="after"
      selectionType="multiple"
      reading={props.readOnly}
      enableTotal
      params={{
        contractId: props.contractId,
        followId: props.followId
      }}
  />;
}
defineExpose(({
  refreshSelectedtInvoiceList
}))
</script>
<style lang='less'>

</style>
