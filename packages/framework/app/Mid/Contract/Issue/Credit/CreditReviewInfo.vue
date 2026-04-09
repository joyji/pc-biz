<template>
    <component :is="render"></component>
</template>

<script setup lang="jsx">

import {onMounted, onUnmounted} from "vue";
const props = defineProps(["param", "reading"])
const state = reactive({ readOnly: props.reading });

onMounted(() => { });

onUnmounted(()=> {
  Object.keys(state).map(key => {
    state[key] = null
  })
})


const render = () => {
    return (
        <DetailInfo
            dataFormId="credit-CreditReviewInfo"
            contextPath="pre"
            params={{ projManageId: props.param.projManageId || props.projManageId }}
            reading={state.readOnly}
        />
    )
};
</script>
<style lang="less"></style>