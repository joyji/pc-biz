<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button} from '@amix/components';
import { Upload } from 'ant-design-vue';
import { markRaw, nextTick, reactive } from 'vue';

const props = defineProps({
  sealId: String,
  contractApplyId:String,
  taskDefKey:String
})
const _this = getCurrentInstance().proxy;

const dataReady =async (voinfo) => {
  _this.voinfo = voinfo;

  _this.voinfo.addValidate('sealNum', (value, object) => {
    // console.log(object);
    return new Promise((resolve, reject) => {
      if (value==null||parseFloat(value) > 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须大于0'
        })

      }
    })
  });

  let res = await _this.$rest.get('/contractSign/checkPetIndustry', {contractApplyId:props.contractApplyId},undefined,"mid")
  if (!res) {
    _this.$Message.warn('没找到出租人信息请联系管理员');
  } else {
    _this.voinfo.setValue('companyId',res)
  }


  _this.dictItems = JSON.parse(JSON.stringify(
      _this.voinfo.getDictItems('sealType')
  ))

  companyIdChangeEvent(_this.voinfo.getValue('companyId'))

  _this.voinfo.setItemOnChange('companyId',(value)=>{
    companyIdChangeEvent(value)
    _this.voinfo.setValue('sealCode','')
  })
  _this.voinfo.setItemOnChange('sealType',(value)=>{
    _this.voinfo.setValue('sealCode','')
  })
  _this.voinfo.setItemOnChange('sealNum',(value)=>{
    _this.voinfo.setValue('sealCode','')
  })


  if(props.taskDefKey == 'ContractSignFlow_01' || props.taskDefKey == 'ContractSignFlow_06'){
    _this.voinfo.setValueReadonly('companyId',true)
  }
  if(props.taskDefKey == 'ContractSignFlow_10'){
    _this.voinfo.setValueReadonly('companyId',true)
    _this.voinfo.setItemVisible('sealCode',true)
  }
}

const companyIdChangeEvent = (value)=> {
  const sealType = _this.voinfo.getValue('sealType');
  const filteredItems = _this.dictItems.filter(item => item.summary.split(',').includes(value));
  const sealTypeEnum = filteredItems.map(item => item.code);
  _this.voinfo.setItemDict('sealType',()=>{
    return filteredItems;
  })
  if (sealType !== undefined && sealType !== '' && sealType !== null){
    if (!sealTypeEnum.contains(sealType)){
      _this.voinfo.setValue("sealType",'');
    }
  }
}

const saveContractSealInfo = (cb) => {
  const companyIdDict = _this.voinfo.getDictItem('companyId',_this.voinfo.getValue('companyId'))
  _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  },{companyName:companyIdDict.name,contractApplyId:props.contractApplyId});
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractsign-ContractSealInfo"
        dataReady={dataReady}
        contextPath="mid"
        params={{
            sealId: props.sealId ? props.sealId : null,
        }}
    />
  </div>;
}

defineExpose({
  saveContractSealInfo
})

</script>
<style lang='less'>

</style>
