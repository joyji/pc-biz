<template>
  <component :is="renderDocListInitInfo"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  initType: String
})
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  if (props.initType === 'ALL') {
    _this.voInfo.setItemVisible("phaseCode", false);
    _this.voInfo.setItemVisible("groupCode", false);
  } else if (props.initType === 'GROUP') {
    _this.voInfo.setItemVisible("phaseCode", false);
  } else {
    _this.voInfo.setItemVisible("groupCode", false);
  }
}

const initDoclist = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  }, {initType: props.initType});
}
const renderDocListInitInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="demo-DocListInitInfo"
            params={{initType: props.initType}}
            formReady={formReady}
            labelWidth={158}
        />
      </div>

  );
}
</script>
