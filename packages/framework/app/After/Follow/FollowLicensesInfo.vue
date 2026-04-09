<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import FollowLicensesUnSelectList from "./FollowLicensesUnSelectList.vue";
import FollowLicensesSelectedList from "./FollowLicensesSelectedList.vue";


let _this = getCurrentInstance().proxy
import {reactive} from "vue";

const props = defineProps(['param', 'readOnly'])
const state = reactive({})

const followLicensesUnSelectList = ref(null)
const followLicensesSelectedList = ref(null);

onMounted(() => {

})


const allRefresh = () => {
  followLicensesUnSelectList.value && followLicensesUnSelectList.value.refreshList();
  followLicensesSelectedList.value && followLicensesSelectedList.value.refreshList();
}


const render = () => {
  return (
      <div>
        <Fieldset legend="许可证信息（待选）" showArrow={true}>
          <FollowLicensesUnSelectList ref={followLicensesUnSelectList} batchNo={props.param.batchNo}
                                      allRefresh={allRefresh} readOnly={props.readOnly}
                                      taskDefKey={props.param.workflowTask.taskDefKey}
                                      taskName={props.param.workflowTask.taskName}/>
        </Fieldset>
        <Fieldset legend="许可证信息（已选）" showArrow={true}>
          <FollowLicensesSelectedList ref={followLicensesSelectedList} batchNo={props.param.batchNo}
                                      allRefresh={allRefresh} readOnly={props.readOnly}
                                      taskDefKey={props.param.workflowTask.taskDefKey}
                                      taskName={props.param.workflowTask.taskName}/>
        </Fieldset>
      </div>
  );
}
defineExpose({})
</script>

<style lang="less">

</style>
