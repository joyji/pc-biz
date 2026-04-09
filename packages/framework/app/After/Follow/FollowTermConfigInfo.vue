<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import { InputNumber } from 'ant-design-vue';

const props = defineProps({
  termConfigId: String
})
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setLabelWidth('180px')
  _this.voinfo.setItemTemplate("acceptanceTermDomestic",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          placeholder={'请输入'}
          value={text}
          min={0}
          onChange={(e)=>_this.voinfo.setValue("acceptanceTermDomestic",e)}
      /></div>个自然日</div>
  })
  _this.voinfo.setItemTemplate("acceptanceTermImported",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          placeholder={'请输入'}
          value={text}
          min={0}
          onChange={(e)=>_this.voinfo.setValue("acceptanceTermImported",e)}
      /></div>个自然日</div>
  })
  _this.voinfo.setItemTemplate("invoiceTermDomestic",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          placeholder={'请输入'}
          value={text}
          min={0}
          onChange={(e)=>_this.voinfo.setValue("invoiceTermDomestic",e)}
      /></div>个自然日</div>
  })
  _this.voinfo.setItemTemplate("invoiceTermImported",(text,record,index)=> {
    const invoiceTermAcceptance = _this.voinfo.getValue("invoiceTermAcceptance")
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          placeholder={'请输入'}
          value={text}
          min={0}
          onChange={(e)=>_this.voinfo.setValue("invoiceTermImported",e)}
      /></div>个自然日 或 验收后
      <div style={{padding:'0 8px'}}><InputNumber
          placeholder={'请输入'}
          value={invoiceTermAcceptance}
          min={0}
          onChange={(e)=>_this.voinfo.setValue("invoiceTermAcceptance",e)}
      /></div>个自然日</div>
  })

  _this.voinfo.setItemTemplate("paymentTerm",(text,record,index)=> {
    return <div style={{display:'flex',alignItems:"center"}}>起租后
      <div style={{padding:'0 8px'}}><InputNumber
          placeholder={'请输入'}
          v-model:value={text}
          min={0}
          onChange={(val)=>{
            //当输入为数值0 的时候，格式化为 '0' 字符串。解决0 不允许输入的问题
            let num=val===0?'0':val
            _this.voinfo.setValue("paymentTerm",num)
          }}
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
  return <div className='fromFollowTermConfigInfo'>
    <DetailInfo
        dataFormId="follow-FollowTermConfigInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
        params={{
          termConfigId: props.termConfigId
        }}
    />
  </div>;
}
defineExpose(({
  save
}))
</script>
<style lang='less'>
.fromFollowTermConfigInfo{
  .ant-form-item-label{
    width: 180px !important;
    flex:0 1 180px !important;
  }
.formItemlabel{
  width: 180px !important;
}
}
</style>
