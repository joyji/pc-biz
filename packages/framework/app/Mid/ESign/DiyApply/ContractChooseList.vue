<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message } from '@amix/components/src/index'

let _this  = getCurrentInstance().proxy;
const props = defineProps({})

const state = reactive({})

onMounted(() => {
})

const formReady = async (voList) => {
};

const dataReady = (voList) => {
    _this.voList = voList;
};

const tableRefresh = () => {
    _this.voList.refresh();
};

// 获取选择的合同
const getSelected = () => {
    return _this.voList.getSelectedRow();
}

const render = () => {
    return (<DataTable
        dataFormId="esign-ContractChooseList"
        pageSize={10}
        contextPath="mid"
        formReady={formReady}
        dataReady={dataReady}
    />)
}

defineExpose({
  getSelected
})
</script>

<style lang="less"></style>