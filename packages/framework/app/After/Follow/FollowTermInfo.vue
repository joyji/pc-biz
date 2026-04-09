<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';

const props = defineProps({
  followId: String,
  contractId: String
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemTemplate("acceptanceTerm",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          readonly
          style="background-color: #f4f4f4;"
        value={text}
        /></div>个自然日</div>
  })
  if(_this.voinfo.getValue("equipmentSource") === '国产设备'){
    _this.voinfo.setItemTemplate("invoiceTerm",(text,record,index)=> {
      const invoiceTermAcceptance = _this.voinfo.getValue("invoiceTermAcceptance")
      return <div style={{display:'flex',alignItems:"center"}}>起租后
        <div style={{padding:'0 8px'}}><InputNumber
            value={text}
            readonly
            style="background-color: #f4f4f4;"
        /></div>个自然日</div>
    })
    _this.voinfo.setItemTemplate("licenseTerm",(text,record,index)=> {
      return <div style={{display:'flex',alignItems:"center"}}>起租后
        <div style={{padding:'0 8px'}}><InputNumber
            value={text}
            readonly
            style="background-color: #f4f4f4;"
        /></div>个自然日</div>
    })
  } else {
    _this.voinfo.setItemTemplate("invoiceTerm",(text,record,index)=> {
      const invoiceTermAcceptance = _this.voinfo.getValue("invoiceTermAcceptance")
      return <div style={{display:'flex',alignItems:"center"}}>起租后
        <div style={{padding:'0 8px'}}><InputNumber
            value={text}
            readonly
            style="background-color: #f4f4f4;"
        /></div>个自然日 或 验收后
        <div style={{padding:'0 8px'}}><InputNumber
            value={invoiceTermAcceptance}
            readonly
            style="background-color: #f4f4f4;"
        /></div>个自然日</div>
    })
  }
  _this.voinfo.setItemTemplate("licenseTerm",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          value={text}
          readonly
          style="background-color: #f4f4f4;"
      /></div>个自然日</div>
  })
  _this.voinfo.setItemTemplate("paymentTerm",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          value={text}
          readonly
          style="background-color: #f4f4f4;"
      /></div>个自然日</div>
  })
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
}

const save = (cb) => {
  _this.voinfo.saveData((error, res) => {
    cb && cb(error, res)
  });
}


const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowTermInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        params={{
          followId: props.followId,
          contractId: props.contractId
        }}
    />
  </div>;
}
defineExpose(({
  save
}))
</script>
<style lang='less'>

</style>
