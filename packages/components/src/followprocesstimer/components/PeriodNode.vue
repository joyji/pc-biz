<template>
    <div class="peroidNode" v-if="hasData">
        {{ state.data.text }}
    </div>
</template>
<script setup>
import { reactive } from 'vue';

const attrs = useAttrs()

const state = reactive({ data: {} });
const hasData = ref(false);

onMounted(() => {
    state.data = attrs.node.data;//获取初始化值
    hasData.value = true;
})


</script>
<style lang="less" scoped>
.peroidNode {
    width: 73px;
    height: 29px;
    line-height: 29px;
    background: #4E5969;
    border-radius: 2px 0px 24px 0;
    color: #fff;
    padding-left: 12px;
}
</style>