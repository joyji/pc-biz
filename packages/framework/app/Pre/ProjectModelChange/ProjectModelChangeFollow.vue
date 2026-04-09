<template>
  <component :is="_renderCompany"></component>
</template>



<script lang="jsx" setup>

import { cache } from "@amix/tools";


import ProjectModelChangeInfo from "./ProjectModelChangeInfo.vue";

const _this = getCurrentInstance().proxy;

const props = defineProps(["param", 'readOnly']);
const projectModelChangeInfoRef = ref(null);
const user = cache.getUser();

const saveData = () => {
  projectModelChangeInfoRef.value.saveValidate();
}

const submitData = (cb) => {
  const voinfo = projectModelChangeInfoRef.value.getVoinfo()
  voinfo?.validate((res) => {
    if (!res) {
      if (props.param.workflowTask.taskDefKey == 'ProjectModelChange01') {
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
          <ProjectModelChangeInfo
              ref={projectModelChangeInfoRef}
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
