<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';
import {Upload} from 'ant-design-vue'
import { markRaw, nextTick, reactive } from 'vue';

const props = defineProps({
  zdBaseIds: String,
  zdBaseId: String,
  modifyFlag: String
})

const _this = getCurrentInstance().proxy;

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  
  _this.voinfo.setItemOnChange('terminateReason',(value)=>{
    terminateReasonChangeEvent(value)
  })
  terminateReasonChangeEvent(_this.voinfo.getValue('terminateReason'))
}

const terminateReasonChangeEvent = (value)=>{
  if(value === 'QTDZSDJQLXMDQX'){
    _this.voinfo.setItemRequired('terminateReasonDesc',true)
    _this.voinfo.setValueReadonly('terminateReasonDesc',false)
  } else {
    _this.voinfo.setItemRequired('terminateReasonDesc',false)
    _this.voinfo.setValueReadonly('terminateReasonDesc',true)
  }
}

const cancelZdBaseInfo = () => {
  return new Promise((resolve,reject)=>{
  _this.voinfo.validate((err)=>{
    if(!err){
      _this.$rest.post('/zd/cancel', {
        'zdBaseIds': props.zdBaseIds,
        'terminateReason':_this.voinfo.getValue('terminateReason'),
        'terminateReasonDesc':_this.voinfo.getValue('terminateReasonDesc'),
        'modifyFlag': props.modifyFlag
      },undefined,"mid").then(res => {
        if (res === '0') {
          _this.$Message.success('推送成功！');
        } else if (res === '1') {
          _this.$Message.error('推送失败');
        } else {
          _this.$Message.success('数据正在推送中，请稍后查看！');
        }
        resolve()
      }).catch(e => {
        reject(e)
        _this.$Message.error(e.message);
      });
    } else {
      _this.$Message.error('请完善信息后提交！');
    }
  })

  })

}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="zd-ZdBaseCancalInfo"
        dataReady={dataReady}
        contextPath="mid"
        params={{
          zdBaseId: props.zdBaseId
        }}
    />
  </div>;
}

defineExpose({
  cancelZdBaseInfo
})

</script>
<style lang='less'>

</style>
