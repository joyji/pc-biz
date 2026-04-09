<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';

const props = defineProps({
  sealId: String,
  suppCoopSignId:String
})
const _this = getCurrentInstance().proxy;

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.dictItems = JSON.parse(JSON.stringify(
      _this.voinfo.getDictItems('sealType')
  ))
  entNameChangeEvent(_this.voinfo.getValue('entName'))
  _this.voinfo.setItemOnChange('entName', value => entNameChangeEvent(value));
  _this.voinfo.setValue("suppCoopSignId",props.suppCoopSignId)
}

const entNameChangeEvent = (entName) =>{
  const sealType = _this.voinfo.getValue('sealType');
  const filteredItems = _this.dictItems.filter(item => item.summary.split(',').includes(entName));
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
  _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="supplier-AddSealApplicationPicker"
        dataReady={dataReady}
        contextPath={'cust'}
        params={{
          sealId: props.sealId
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
