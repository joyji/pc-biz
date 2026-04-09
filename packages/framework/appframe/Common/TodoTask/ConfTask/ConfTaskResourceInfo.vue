<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const attrs = useAttrs();

const props = defineProps(["resourceId", "taskCode"])
const _this = getCurrentInstance().proxy;

const state = reactive({
  resourceId: props.resourceId,
  taskCode: props.taskCode
});

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setData({
    taskCode: state.taskCode
  });
}
const saveResource = (cb) => {
  return _this.voinfo.saveData().then(value => {
    if (value != null) {
      cb("", "");
    }
  }).catch(error => {
    cb(error, "");
  });
}

const render = () => {
  return <div>
    <div>
      <Fieldset legend="任务资源信息">
        <DetailInfo
            dataFormId="configuration-ConfTaskResourceInfo"
            params={{
              resourceId: state.resourceId
            }}
            formReady={formReady}
            dataReady={dataReady}
            contextPath={"workflow"}
        />
      </Fieldset>
    </div>
  </div>;
}
defineExpose({saveResource})
</script>
<style lang='less'>

</style>
