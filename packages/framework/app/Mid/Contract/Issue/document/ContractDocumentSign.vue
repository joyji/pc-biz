<template>
    <component :is="render"></component>
</template>

<script setup lang="jsx">

let _this  = getCurrentInstance().proxy;
const props = defineProps({
    contractDocSignatoryId: String,
});
const state = reactive({});

onMounted(() => { });

const render = () => {
    return (
        <div>
            配置签章
        </div>
    );
};
</script>
<style lang="less"></style>