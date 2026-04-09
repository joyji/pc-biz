<template>
    <component :is="renderTabPane"></component>
</template>
<script setup lang="jsx">
import { Tabs } from 'ant-design-vue';

const COMPONENT_NAME = 'RoTabPane'
defineOptions({
  name: COMPONENT_NAME
})

const TabPane = Tabs.TabPane;
const props = defineProps({
    paneKey: String,
    forceUpdate: Boolean,
    forceRender: Boolean,
    children: Object,
    tab:String,
    key:String
})
const getResult = (v, k) => {
    return (
        typeof v !== 'undefined' ?
            Array.isArray(v) ? v.includes(k) : typeof v === 'boolean' ?
                v : typeof v === 'string' ? v === k : false : false
    );
};
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
const renderTabPane = () => {
    const children = _this.$slots.default() || props.children;
    const isUpdate = getResult(props.forceUpdate, props.paneKey);
    const isRender = getResult(props.forceRender, props.paneKey);
    return (<TabPane {...attrs} tab={props.tab} key={props.paneKey||attrs.tabKey} forceRender={isRender}>
        <Fragment>{children}</Fragment>
    </TabPane>);
}
</script>
