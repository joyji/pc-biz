<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param']);

const formReady = async (voList) => {
    _this.voList = voList;
  _this.voList.setColFixed(['classLevel'],'left')

}

const dataReady = (voList) => {
    _this.voList = voList;
}

const render = () => {
    return (
        <DataTable
            dataFormId="assetcategory-PreManageClassStatisticsList"
            formReady={formReady}
            dataReady={dataReady}
            contextPath="after"
            pageSize={10}
            params={{ applyId: props.param.applyId }
            }
        />
    );
}

defineExpose({
    _this
});
</script>