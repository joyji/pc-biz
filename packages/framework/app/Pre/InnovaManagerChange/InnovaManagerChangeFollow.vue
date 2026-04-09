<template>
  <component :is="_renderCompany"></component>
</template>



<script lang="jsx" setup>

import { cache } from "@amix/tools";


import InnovaManagerChangeInfo from "./InnovaManagerChangeInfo.vue";

const _this = getCurrentInstance().proxy;

const props = defineProps(["param", 'readOnly']);
const innovaManagerChangeInfoRef = ref(null);
const user = cache.getUser();

const saveData = () => {
  innovaManagerChangeInfoRef.value.saveValidate();
}

const submitData = (cb) => {
  const voinfo = innovaManagerChangeInfoRef.value.getVoinfo()
  voinfo?.validate((res) => {
    if (!res) {
      if (props.param.workflowTask.taskDefKey == 'InnovaManagerChange01') {
        voinfo?.saveData();
      }
      cb();
    } else {
      _this.$Message.error("信息录入不完整或录入错误，请确认。");
    }
  })
}


const _renderCompany = () => {
  return (
    <div>
      <div>
        <Fieldset legend="基本信息">
          <InnovaManagerChangeInfo
              ref={innovaManagerChangeInfoRef}
              param={{ ...props.param }}
              readOnly={props.readOnly}
          />
        </Fieldset>
      </div>
    </div>
  );
};
defineExpose({
  saveData,
  submitData
});
</script>
