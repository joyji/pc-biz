<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';

const props = defineProps({
  invoiceId: String,
  contractId: String
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo 
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
  let abnormalColumnList = _this.voinfo.getValue('abnormalColumnList')
  _this.voinfo.setItemTemplate('invoiceNo',(text)=>{
    return <span>{text}</span>
  })
  let readonlyCss={width: 'calc(100% - 18px)',marginRight:'5px',whiteSpace: 'nowrap',overflow: 'hidden',textOverflow: 'ellipsis'};

  Object.keys(_this.voinfo.getData()).filter(i=>i!=='invoiceNo').map(item=>{
    if(item!='buyerAddrTel'){
      if (item == 'invoiceType'){
        if(abnormalColumnList.includes(item)){
          _this.voinfo.setItemNotes(item,()=><div><Icon style={{color:'#F53F3F'}} type={'Icon-Message-Error-1-Medium'}/> <a onClick={() => look()}>查看发票</a></div>)
        }else{
          _this.voinfo.setItemNotes(item,()=><div><Icon style={{color:'#00B42A'}} type={'Icon-Message-Success-1-Medium'}/> <a onClick={() => look()}>查看发票</a></div>)
        }
      }else {
        if(abnormalColumnList.includes(item)){
          _this.voinfo.setItemNotes(item,()=><Icon style={{color:'#F53F3F'}} type={'Icon-Message-Error-1-Medium'}/>)
        }else{
          _this.voinfo.setItemNotes(item,()=><Icon style={{color:'#00B42A'}} type={'Icon-Message-Success-1-Medium'}/>)
        }
      }
    }
    else{
      //buyerAddrTel:购买方地址电话，字段超长的特殊处理
      if(_this.voinfo.getValue('buyerAddrTel')){
        _this.voinfo.setItemTips(item, _this.voinfo.getValue('buyerAddrTel'));
      }
      if(abnormalColumnList.includes(item)){
        _this.voinfo.setItemTemplate('buyerAddrTel',(text)=>{
          return <div style={{width:'100%'}}><input value={text} disabled style={readonlyCss}/><Icon style={{color:'#F53F3F'}} type={'Icon-Message-Error-1-Medium'}/></div>
        })
      }else{
        _this.voinfo.setItemTemplate('buyerAddrTel',(text)=>{
          return <div style={{width:'100%'}}><input value={text} disabled style={readonlyCss}/><Icon style={{color:'#00B42A'}} type={'Icon-Message-Success-1-Medium'}/></div>
        })
      }
    }
  })
}

const  look = () =>{
  var record = _this.voinfo.getData();
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
}

const render = () => {
  return <div class='follow-ContractInvoiceInfo'>
    <DetailInfo
        dataFormId="follow-ContractInvoiceInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        params={{
          invoiceId: props.invoiceId,
          contractId: props.contractId
        }}
    />
  </div>;
}
</script>
<style lang='less'>
.follow-ContractInvoiceInfo {
  .ro-item-container:has(label[for="form_item_buyerAddrTel"]) {
    & > div:first-child > div:first-child {
      width: calc(100% - 24px);
      color: red !important;
    }
  }
  .ro-item-container:has(label[for="form_item_buyerBankAccount"]) {
    & > div:first-child > div:first-child {
      width: calc(100% - 24px);
    }
  }
}
</style>
