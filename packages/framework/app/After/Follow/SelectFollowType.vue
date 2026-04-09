<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {reactive} from 'vue';

const props = defineProps({
})
const state = reactive({
})
const _this = getCurrentInstance().proxy;
const formReady = (voinfo) => {
  _this.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo
}

const getFollowType = () => {
  _this.voinfo.validateItem('followType')
  return _this.voinfo.getValue('followType');
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-SelectFollowType"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="after"
    />
  </div>;
}
defineExpose(({
  getFollowType
}))
</script>
<style lang='less'>

</style>
