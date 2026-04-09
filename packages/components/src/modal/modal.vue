<template>
    <component :is="render"></component>
</template>
<script setup lang="jsx">
import { ConfigProvider, Modal } from 'ant-design-vue';
import { getMainColor, initialColor } from '../../utils/color';
const _this = getCurrentInstance().proxy
const attrs = useAttrs()
const mainColor = ref(initialColor)
onMounted(() => {
    mainColor.value = getMainColor()
})
const render = () => {
    return (
        <ConfigProvider theme={{token: {colorPrimary: mainColor.value, borderRadius: 2}}}>
            <Modal {...attrs}>
                {_this.$slots.default()}
            </Modal>
        </ConfigProvider>
    )
}
</script>