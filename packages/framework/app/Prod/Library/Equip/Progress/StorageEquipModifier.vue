<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DetailInfo } from "@amix/components";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["equipId","storageRecordId","taskDefKey"]);
const state = reactive({
  equipmentTypeItems:[],
  classifyLevelTwoItems:[],
  classifyLevelThreeItems:[],
  classifyLevelFourItems:[]
});

onMounted(()=>{
  _this.$rest.get('/brand/equipmentType/tree').then(data=>{
    state.equipmentTypeItems = data;
  })
})

// 一级分类监听事件
const classifyLevelOneChangeEvent = (value) =>{
  if (value !== null){
    _this.voInfo.setData({
      classifyLevelTwo: null,
      classifyLevelThree: null,
      classifyLevelFour: null
    });
  }
  _this.voInfo.setItemDict('classifyLevelTwo',()=>{
    state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelTwoItems;
  });
}

// 二级分类监听事件
const classifyLevelTwoChangeEvent = (value) =>{
  if (value !== null){
    _this.voInfo.setData({
      classifyLevelThree: null,
      classifyLevelFour: null
    });
  }
  _this.voInfo.setItemDict('classifyLevelThree',()=>{
    state.classifyLevelThreeItems = state.classifyLevelTwoItems?.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelThreeItems;
  })
}

// 三级分类监听事件
const classifyLevelThreeChangeEvent = (value) =>{
  if (value !== null){
    _this.voInfo.setValue('classifyLevelFour',null);
  }
  _this.voInfo.setItemDict('classifyLevelFour',()=>{
    state.classifyLevelFourItems = state.classifyLevelThreeItems?.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelFourItems;
  })
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  initClassifyLevel();
  _this.voInfo.setItemOnChange('classifyLevelOne', value => classifyLevelOneChangeEvent(value));
  _this.voInfo.setItemOnChange('classifyLevelTwo', value => classifyLevelTwoChangeEvent(value));
  _this.voInfo.setItemOnChange('classifyLevelThree', value => classifyLevelThreeChangeEvent(value));
  if (props.taskDefKey === 'EquipStorageFlow_03') {
    _this.voInfo.setItemRequired('isDealerAuthCert', true);
  }else {
    _this.voInfo.setValueReadonly('isDealerAuthCert', false);
  }
};

const initClassifyLevel = () =>{
  const classifyLevelOne = _this.voInfo.getValue('classifyLevelOne');
  const classifyLevelTwo = _this.voInfo.getValue('classifyLevelTwo');
  const classifyLevelThree = _this.voInfo.getValue('classifyLevelThree');
  _this.voInfo.setItemDict('classifyLevelTwo',()=>{
    state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === classifyLevelOne)[0]?.children||[];
    return state.classifyLevelTwoItems;
  });

  _this.voInfo.setItemDict('classifyLevelThree',()=>{
    state.classifyLevelThreeItems = state.classifyLevelTwoItems?.filter(item => item.code === classifyLevelTwo)[0]?.children||[];
    return state.classifyLevelThreeItems;
  })

  _this.voInfo.setItemDict('classifyLevelFour',()=>{
    state.classifyLevelFourItems = state.classifyLevelThreeItems?.filter(item => item.code === classifyLevelThree)[0]?.children||[];
    return state.classifyLevelFourItems;
  })
}

const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if(!err){
      cb(err, values);
    }
  },{
    operationType: 'Storage',
    storageRecordId: props.storageRecordId
  });
};

const render = () => {
  return (
    <DetailInfo
      dataFormId="equip-StorageEquipModifier"
      formReady={formReady}
      contextPath={'Prod'}
      params={{ equipId: props.equipId }}
    />
  );
};
defineExpose({ saveData });
</script>

<style lang="less"></style>
