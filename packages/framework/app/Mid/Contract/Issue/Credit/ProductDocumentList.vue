<template>
    <component :is="render"></component>
</template>

<script setup lang="jsx">

import {onUnmounted} from "vue";
let _this  = getCurrentInstance().proxy;
const props = defineProps(["param", "reading"])
let insThis = {}
insThis.projManageId = props.param.projManageId || props.projManageId
const state = reactive({ readOnly: props.reading });

onMounted(() => { });

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.setColumnTemplate('fileName', (text, record, i) => {
    return (<a onClick={() => fileNameOpen(text, record, i)}>{text}</a>)
  })
}

const fileNameOpen = (text, record, i) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
}

const render = () => {
    return (
        <DataTable
            dataFormId="credit-productDocumentList"
            formReady={formReady}
            selectionType="multiple"
            contextPath="pre"
            params={{ projManageId: insThis.projManageId }}
            reading={state.readOnly}
        />
    )
};
</script>
<style lang="less"></style>