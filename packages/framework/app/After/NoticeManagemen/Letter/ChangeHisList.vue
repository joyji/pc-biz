<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const state = reactive({});

const formReady = async (voList) => {
    _this.voList = voList;
};

const dataReady = async (voList) => {
};

// 刷新数据
const tableRefresh = () => {
    _this.voList.refresh();
}

const render = () => {
    return (
        <DataTable
            dataFormId="letters-ChangeHisList"
            formReady={formReady}
            dataReady={dataReady}
            contextPath="after"
            pageSize={10}
        />
    );
};
</script>