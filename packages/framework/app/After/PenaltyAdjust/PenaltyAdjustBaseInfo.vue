<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'taskDefKey', 'setComment']);

const state = reactive({});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  if (props.param.readonly) {
    _this.voInfo.setReadingMode('penaltyInstructions', true);
  }
  if (props.param.taskDefKey === 'PenaltyAdjustProcess_01') {
    props.setComment && props.setComment(_this.voInfo.getValue('penaltyInstructions'))
    _this.voInfo.setItemOnChange('penaltyInstructions', (text) => {
      props.setComment && props.setComment(text)
    })
  }

}

const handleSave = (cb) => {
  _this.voInfo.validate(error => {
    if (!error) {
      _this.voInfo.saveData((err, value) => {
        if (!err) {
          _this.voInfo.refresh();
          if (cb) {
            cb();
          }
        }
      });
    }
  });
}

const refresh = () => {
  _this.voInfo.refresh();
}

const render = () => {
  return (<DetailInfo
    dataFormId="penaltyadjust-PenaltyAdjustBaseInfo"
    formReady={formReady}
    contextPath="after"
    params={{ applyId: props.param.applyId }}
  />)
}

defineExpose({
  handleSave,
  refresh
})
</script>
