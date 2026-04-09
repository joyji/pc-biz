<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';

const props = defineProps(['param'])
const _this = getCurrentInstance().proxy;

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
    _this.voinfo.setItemColSpan('signPremise',3)
    _this.voinfo.setItemTemplate('signPremise',(text)=>{
      return <div style={{width:'100%'}}><TextArea onChange={value=>_this.voinfo.setValue('signPremise',value)} readOnly={true}value={text} showAll={true}  customLength={2000}/></div>
})
  
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractsign-ContractReviewInfo"
        dataReady={dataReady}
        contextPath="mid"
        params={{
          contractApplyId: props.param.contractApplyId
        }}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
