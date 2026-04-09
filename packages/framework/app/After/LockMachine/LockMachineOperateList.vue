<template>
    <component :is="render"></component>
</template>

<script setup lang="jsx">

const props = defineProps(['basicInfoId']);

const _this = getCurrentInstance().proxy;

const formReady = async (voList) => {
    _this.voList = voList;
};

const dataReady = async () => {
    _this.voList = voList;
};

const tableRefresh = () => {
    _this.voList.refresh();
};

const render = () => {
    return (
        <div>
            <DataTable dataFormId="lockmachine-LockMachineRecordList"
                formReady={formReady}
                dataReady={dataReady}
                contextPath="after"
                params={{ basicInfoId: props.basicInfoId }}
            />
        </div>
    );
};
</script>