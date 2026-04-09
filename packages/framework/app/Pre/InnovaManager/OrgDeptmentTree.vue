<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { utils } from '@amix/tools';
import { Tree } from 'ant-design-vue'
import { onMounted } from 'vue';

const { fmtTreeData } = utils;

const _this = getCurrentInstance().proxy;


const props = defineProps(['selectedKeys', 'selectedNames'])

const state = reactive({
  dataSource: [],
  expandedKeys: [],
  selectedKeys: [],
  selectedNames: []
});

onMounted(() => {
  _this.$openLoading()
  _this.$rest.get('/org/getOrgTreeByOrgId/YLKJ', {}, null, 'config')
    .then((data) => {
      if(data.code === '00000000') {
        state.dataSource = fmtTreeData(data.data);
        state.expandedKeys = ['YLKJ'];
        // 仅在初始状态下设置选中值，避免覆盖已有选择
        if (!state.selectedKeys || state.selectedKeys.length === 0) {
          state.selectedKeys = props.selectedKeys || [];
        }
        if (!state.selectedNames || state.selectedNames.length === 0) {
          state.selectedNames = props.selectedNames || [];
        }
      } else {
        state.dataSource = []
      }
      _this.$closeLoading()
    })
})

const treeOnCheck = (selectedKeys, info) => {
  if (state.selectedKeys.includes(info.node.key)) {
    state.selectedKeys = state.selectedKeys.filter(item => item !== info.node.key)
    state.selectedNames = state.selectedNames.filter(item => item !== info.node.name)
  } else {
    state.selectedKeys.push(info.node.key)
    state.selectedNames.push(info.node.name)
  }
}

const getDataKey = () => {
  return state.selectedKeys;
};
const getDataName = () => {
  return state.selectedNames;
};


const render = () => {
  return state.dataSource.length && (
      <div>
          <Tree
            multiple
            checkedKeys={state.selectedKeys}
            checkStrictly={true}
            defaultExpandedKeys={state.expandedKeys}
            checkable={true}
            treeData={state.dataSource}
            fieldNames={{children: 'children', title: 'name', key: 'levelCode'}}
            onCheck={treeOnCheck}
          >
          </Tree>
      </div>
  );
}
defineExpose({ getDataKey, getDataName});

</script>

<style lang='less'>
.ant-tree-treenode-leaf-last:first-child {
  .ant-tree-checkbox {
    display: none;
  }
}
</style>