<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {reactive} from "vue";
import ContractArchiveBaseInfo from "./ContractArchiveBaseInfo.vue";
import ContractArchiveDocList from "./ContractArchiveDocList.vue";

const  _this  = getCurrentInstance().proxy;

const props = defineProps(['param'])
const state = reactive({
  show: false,
  loading: true
})

const record = {
  taskId:props.param.record.taskId,
  taskName:props.param.workflowTask.taskName,
  taskDefKey:props.param.workflowTask.taskDefKey,
};
const contractArchiveBaseInfoRef = ref('')

const saveAll = () => {
  return new Promise((resolve, reject) => {
    Promise.all([
      contractArchiveBaseInfoRef.value.saveContractBaseInfo()
    ]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}

const commitAll =() => {
  return new Promise((resolve, reject) => {
    Promise.all([
      contractArchiveBaseInfoRef.value.commitContractBaseInfo()
    ]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
  
}

const getName = () =>{
  return contractArchiveBaseInfoRef.value.getName()
}

const render = () => {

  return (<div>
        <Fieldset legend="基本信息" showArrow={false}>
          <ContractArchiveBaseInfo
              contractId={props.param.contractId}
              archiveApplyId={props.param.archiveApplyId}
              taskDefKey={props.param.workflowTask.taskDefKey}
              readOnly={props.param.readOnly}
              ref={contractArchiveBaseInfoRef}/>
        </Fieldset>
        <Fieldset legend="归档文件清单" showArrow={false}>
          <ContractArchiveDocList
              contractId={props.param.contractId}
              archiveApplyId={props.param.archiveApplyId}
              taskDefKey={props.param.workflowTask.taskDefKey}
              getName={getName}
              record={record}
              readOnly={props.param.readOnly}
             />
        </Fieldset>
      </div>

  );
}
defineExpose({
  saveAll,
  commitAll
})
</script>

<style lang="less">

</style>
