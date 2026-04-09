<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo} from "@amix/components";
let _this  = getCurrentInstance().proxy;
const props = defineProps(["params","readOnly"]);

onMounted(() => {
  console.log("price------equipId",props.params.equipId)
})
const dataReady = async (voInfo) => {
}


const getData = (voInfo) => {
   return _this.voInfo.getData()
}
const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setAllReadingMode(true);
}

const render = () => {
    return (
        <DetailInfo
            //dataFormId="equip-PriceDetail_ChangeBefore"
            dataFormId="equip-PriceDetail_ChangeBefore_1"
            formReady={formReady}
            dataReady={dataReady}
            reading={props.readOnly}
            params={{recordId:props.params.recordId}}
            //params={{equipId:props.params.equipId}}
            contextPath={'Prod'}
        />
    )
}
defineExpose({
  getData
})


</script>