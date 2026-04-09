<template>
  <component :is="_renderCompany"></component>
</template>



<script lang="jsx" setup>

import { cache } from "@amix/tools";
import { DetailInfo } from "@amix/components";
import { Button } from 'ant-design-vue';

import InnovaManagerInfo from "./InnovaManagerInfo.vue";

const _this = getCurrentInstance().proxy;

const props = defineProps(["param", 'readOnly']);
const innovaManagerInfoRef = ref(null);
const user = cache.getUser();

const saveData = () => {
  innovaManagerInfoRef.value.saveValidate();
}

const submitData = (cb) => {
  const voinfo = innovaManagerInfoRef.value.getVoinfo()
  voinfo?.validate((res) => {
    if (!res) {
      if (props.param.workflowTask.taskDefKey == 'InnovaManager01') {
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
          <InnovaManagerInfo
              ref={innovaManagerInfoRef}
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
