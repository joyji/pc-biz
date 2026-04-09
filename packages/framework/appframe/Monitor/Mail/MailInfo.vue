<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(['mailId'])

const state = reactive({})

onMounted(() => {
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemTemplate('content', (value, item) => {
    if (_this.voInfo.getValue('isHtml') === 'Y') {
      const innerImageFileJson = _this.voInfo.getValue('innerImageFileJson');
      let newValue = value;
      if (innerImageFileJson) {
        const imageFileMap = JSON.parse(innerImageFileJson);
        for (const key in imageFileMap) {
          const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${imageFileMap[key]}`, true);
          newValue = newValue.replace(`cid:${key}`, fileUrl);
        }
      }
      return <div v-html={newValue}></div>
    } else {
      return <TextArea v-model={value}/>;
    }
  })
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const render = () => {
  const {mailId} = props;
  return (
      <div>
        <DetailInfo
            dataFormId="monitor-MailInfo"
            params={{
              mailId
            }}
            formReady={formReady}
            dataReady={dataReady}
            reading
        />
      </div>
  );
};
</script>

<style lang="less">
</style>
