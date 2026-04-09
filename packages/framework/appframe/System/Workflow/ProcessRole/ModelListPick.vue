<template>
    <component :is='_render'></component>
</template>

<script lang="jsx" setup>

let _this = getCurrentInstance().proxy

const props = defineProps(['selectedKeys'])

const state = reactive({
})

const formReady = (voList) => {
    _this.voList = voList
}

const dataReady = (voList) => {
    _this.voList = voList
    if (props.selectedKeys && props.selectedKeys.length > 0) {
        _this.voList.setSelectedRows(props.selectedKeys);
    }
};

const tableRefresh = () => {
    _this.voList.refresh()
}

//新增
const handleAdd = () => {

}

const getSelectedRows = () => {
    return _this.voList.getAllSelectedRows()    
}

const _render = () => {
    return (
        <DataTable
           dataFormId= "workflow-ModelListPick"
            formReady = { formReady }
            dataReady = { dataReady }
            pageSize = { 15}
            majorKey={'modelKey'} 
            selectionType = { "multiple"}
            params = {{ }}
            contextPath = "workflow"
            autoScroll = { true}
    />
    )
}

defineExpose({
    getSelectedRows
})

</script>
<style lang='less'></style>