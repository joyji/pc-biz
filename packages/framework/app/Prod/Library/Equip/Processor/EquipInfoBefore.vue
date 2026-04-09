<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo} from "@amix/components";
let _this  = getCurrentInstance().proxy;
const props = defineProps(["params","readOnly"]);

onMounted(() => {

})

const dataReady = async (voInfo) => {
}


const getData = (voInfo) => {
   return _this.voInfo.getData()
}
const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setAllReadingMode(true);
  // medEquipTypeChangeEvent(_this.voInfo.getValue('medEquipType'))
  // _this.voInfo.setItemOnChange('medEquipType', value => medEquipTypeChangeEvent(value));



}
const medEquipTypeChangeEvent = (value) =>{
  if (['TwoCategory','ThreeCategory'].includes(value)){
    _this.voInfo.setItemRequired('medDeviceRegCode', true);
    _this.voInfo.setItemRequired('medDeviceRegStartDate', true);
    _this.voInfo.setItemRequired('medDeviceRegEndDate', true);
  }else {
    _this.voInfo.setItemRequired('medDeviceRegCode', false);
    _this.voInfo.setItemRequired('medDeviceRegStartDate', false);
    _this.voInfo.setItemRequired('medDeviceRegEndDate', false);
  }
}
const render = () => {
    return (
        <DetailInfo
            dataFormId="equip-Detail_ChangeBefore_1"
            formReady={formReady}
            dataReady={dataReady}
            reading={props.readOnly}
            //params={{equipId: props.params.equipId}}
            params={{recordId:props.params.recordId}}
            contextPath={'Prod'}

        />
    )
}
defineExpose({
  getData
})


</script>