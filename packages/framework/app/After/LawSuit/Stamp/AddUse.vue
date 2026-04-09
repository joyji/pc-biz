<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"


const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("stampId", props.param.stampId);
  _this.voInfo.setItemOnChange('company',(value) => {
    _this.voInfo.setValue('type', '');
    changeSealType(value)
  })
  _this.dictItems = _this.voInfo.getDictItems('type');
  _this.voInfo.getValue('company') && changeSealType(_this.voInfo.getValue('company'));
  _this.voInfo.setItemOnChange('num',(text)=>{
    if(text !== '' && text !== undefined && (text<=0 || text > 600)){
      _this.voInfo.setValue('num', 1);
      nextTick(()=>{
        _this.voInfo.setValue('num','')
      })
    }
  })
  _this.voInfo.setItemOnChange('phr',(text)=>{
    if( text !== '' && text !== undefined && (text<=0 || text > 600)){
      _this.voInfo.setValue('phr',1);
      nextTick(()=>{
        _this.voInfo.setValue('phr','')
      })
    }
  })
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

const changeSealType = (value) => {
  const sealType = _this.voInfo.getValue('type');
  const filteredItems = _this.dictItems.filter(item => item.summary.split(',').includes(value));
  const sealTypeEnum = filteredItems.map(item => item.code);
  _this.voInfo.setItemDict('type',()=>{
    return filteredItems;
  })
  if (sealType !== undefined && sealType !== '' && sealType !== null){
    if (!sealTypeEnum.contains(sealType)){
      _this.voInfo.setValue("type",'');
    }
  }
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitstamp-useAdd"
      dataReady={dataReady}
      contextPath="after"
      saveMessageEnable={false}
      params={{ useId: props.param.useId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  save
})
</script>