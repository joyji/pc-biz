<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"


const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemRequired('baseDate',props.param.flag)

  _this.$rest.post('/lawsuitstamp/getStampContract', {
    "stampId": props.param.stampId
  }, null, 'after').then((res) => {
    if (res.data !== null && res.data !== undefined){
      const dict = res.data.map((item) => {
        return {
          code: item.contractNo,
          name: item.contractNo
        };
      });
      _this.voInfo.setItemDict('contractNo', () => [...new Set(dict.map(JSON.stringify))].map(JSON.parse))
    }

  }).catch(e => {
    _this.$Notify.error(e.message);
  });

}

const dataReady = (voInfo) => {

}

const getRelationContractData = () =>{
    return _this.voInfo.getData()
}

const validate = (cb) =>{
  return _this.voInfo.validate(cb)
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitstamp-relationContract"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
    />
  )
}
defineExpose({
  getRelationContractData,
  validate
})
</script>