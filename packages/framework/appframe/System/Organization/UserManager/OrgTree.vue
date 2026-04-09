<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { onMounted } from 'vue';
import { Spin } from '@amix/components'
import Tree from './Tree.vue'

const _this = getCurrentInstance().proxy;
const props = defineProps({
    selectedData: Array,
    selectedTreeNode: Array,
    defaultExpandedKeys: Array,
});
const state = reactive({
    dataSource: [],
    selectedData: props.selectedData,
    selectedTreeNode: props.selectedTreeNode,
    defaultExpandedKeys: props.defaultExpandedKeys,
    loading: true,
    isSelected: false,
});
onMounted(() => {
    _this.$rest.get('/org/allOrgTree', undefined, undefined, 'config').then(data => {
        if (data.code === '00000000') {
            state.dataSource = data.data;
            state.loading = false;
        }

    });
})
const onCheck = (value, e) => {
    state.selectedData = value;
    state.selectedTreeNode = e.checkedNodes.map(item => item?.props?.value || item?.value);
    state.isSelected = true;

};

const getSelectTreeNode = ()=>{
    return {selectedTreeNode:state.selectedTreeNode,selectedData:state.selectedData}
}
const getSelectedData = (data, selectedKeys = []) => {
    data.map(item => {
        if (item.value && item.value.rw) {
            selectedKeys.push(item.value.code);
        } else if (item.children && item.children.length > 0) {
            getSelectedData(item.children, selectedKeys);
        }
    });
    return selectedKeys;
};

const render = () => {
    if (state.loading) {
        return (
            <div
                style={{ textAlign: 'center' }}
            >
                <Spin
                    spinning={loading}
                    tip="正在获取数据，请稍后..."
                />
            </div>
        )
    }
    return <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Tree
            checkable
            defaultExpandedKeys={state.defaultExpandedKeys}
            dataSource={state.dataSource}
            checkedKeys={state.selectedData}
            onCheck={onCheck}
            nodeTitle="value.name"
            nodeKey="value.code"
            childrenKey="children"
        />
    </div>
}
defineExpose({
    getSelectTreeNode
})
</script>
<style lang='less'></style>
