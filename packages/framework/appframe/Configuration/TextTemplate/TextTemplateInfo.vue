<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  templateCode: String,
  copy: Boolean
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue('originTemplateCode', props.templateCode)
  _this.voInfo.setItemOnChange('useTemplateFile', useTemplateFileOnChange);
  const objectType = _this.voInfo.getValue('objectType',)
  setItemVisibleAndRequired('templateTopic', objectType === 'Email');
  setItemVisibleAndRequired('templateType', objectType === 'WeCom');
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  const {templateCode,copy} = props;
  _this.voInfo.setValue('originTemplateCode', templateCode)
  debugger
  if(copy){
    _this.voInfo.setValue('templateCode', '');
    _this.voInfo.setValue('templateStatus','VALID');
    _this.voInfo.setValue('createdBy',null);
    _this.voInfo.setValue('createdTime',null);
    _this.voInfo.setValue('updatedBy',null);
    _this.voInfo.setValue('updatedTime',null);
    _this.voInfo.setValue('invalidTime',null);
  }
  useTemplateFileOnChange(_this.voInfo.getValue('useTemplateFile'))
  if (templateCode) {
    _this.voInfo.setValueReadonly('templateCode', true);
  } else {
    _this.voInfo.setValueReadonly('templateCode', false);
  }
  _this.voInfo.setItemOnChange('objectType', (value) => {
    _this.voInfo.setValue('templateContent',null);
    setItemVisibleAndRequired('templateTopic', value === 'Email');
    setItemVisibleAndRequired('templateType', value === 'WeCom');
  })
};

const setItemVisibleAndRequired = (value, flag) => {
  _this.voInfo.setItemVisible(value, flag);
  _this.voInfo.setItemRequired(value, flag);
}

const useTemplateFileOnChange = (value) => {
  const useTemplateFileFlag = (value === 'Y');
  _this.voInfo.setItemVisible('templateFileName', useTemplateFileFlag);
  _this.voInfo.setItemRequired('templateFileName', useTemplateFileFlag);
  _this.voInfo.setItemVisible('templateContent', !useTemplateFileFlag);
  _this.voInfo.setItemRequired('templateContent', !useTemplateFileFlag);
};

const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed);
    }
    cb(err, values);
  });
};


const render = () => {
  return (
      <DetailInfo
          dataFormId="configuration-ConfTextTemplateInfo"
          params={{
            templateCode: props.templateCode
          }}
          formReady={formReady}
          dataReady={dataReady}
      />
  )
}

defineExpose({
  saveData
})
</script>

<style lang="less">
</style>
