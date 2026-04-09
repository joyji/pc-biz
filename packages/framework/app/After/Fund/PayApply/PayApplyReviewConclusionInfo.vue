<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

const props = defineProps(['param', 'readOnly']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
}

const saveData = () => {
  return _this.voinfo.saveData();
}
const saveWithoutValidate = () => {
  return _this.voinfo.saveWithoutValidate();
}
const render = () => {
  return (
    <div>
      <Fieldset legend={"评审结论表"} showArrow={true}>
        <DetailInfo
          dataFormId="payapply-PayApplyReviewConclusionInfo"
          params={{
            payId: props.param?.payId,
          }}
          contextPath="after"
          formReady={formReady}
          reading={props.readOnly}
          saveMessageEnable={false}
        />
      </Fieldset>
    </div>
  )
}

defineExpose({
  saveData,
  saveWithoutValidate
})
</script>
