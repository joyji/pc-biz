<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, DetailInfo, Message, Upload } from "@amix/components";

const props = defineProps(["params", "reviewId", 'refresh', 'updateId']);

let _this  = getCurrentInstance().proxy;

const state = reactive({ params: { reviewId: null } });
state.params.reviewId = props.reviewId;
state.params.updateId = props.updateId;


onMounted(() => {
});
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue('reviewId', state.params.reviewId);
  _this.voInfo.setItemOnChange('companyName',(value) => {
    _this.voInfo.setValue('sealType', '');
    changeSealType(value)
  })
  _this.dictItems = _this.voInfo.getDictItems('sealType');
  _this.voInfo.getValue('companyName') && changeSealType(_this.voInfo.getValue('companyName'));
};
const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemOnChange('num',(text)=>{
    if(text !== '' && text !== undefined && (text<=0 || text > 600)){
      _this.voInfo.setValue('num', 1);
      nextTick(()=>{
        _this.voInfo.setValue('num','')
      })
    }
  })
  _this.voInfo.setItemOnChange('sealNum',(text)=>{
    if( text !== '' && text !== undefined && (text<=0 || text > 600)){
      _this.voInfo.setValue('sealNum',1);
      nextTick(()=>{
        _this.voInfo.setValue('sealNum','')
      })
    }
  })
};
const getData = () => {
  _this.voInfo.getData();
}


const changeSealType = (value) => {
  _this.voInfo.setItemDict('sealType',()=>{
    return _this.dictItems.filter(item => item.summary.split(',').includes(value));
  })
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.saveData().then(res => {
      resolve && resolve(res);
    }).catch(e => {
      reject && reject(e);
    });
  });
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="filereview-addSealInfo"
          formReady={formReady}
          dataReady={dataReady}
          params={{sealId: state.params.updateId}}
          contextPath={'after'}
      />
  );
};
defineExpose({
  save,
  getData,
})
</script>