<template>
    <component :is="_renderRoleToPrivilegeList" />
</template>

<script setup lang="jsx">
import { Tree, Spin, Button } from 'ant-design-vue'
import { initialData, setCheckBox, updateDataSource, minusChecks, removeComma, getCheckedNode } from './tools'
import { getFlatData } from './utils'
import CheckedBox from './CheckedBox'
const { _prefix } = inject('GLOBAL_CONFIG', {})
const TreeNode = Tree.TreeNode
const _this = getCurrentInstance().proxy
const props = defineProps({
  roleId: String,
  roleCode: String
})
const state = reactive({
  dataSource: [],
  selectedTreeNode: [],
  curSelected: [],
  loading: true
})

onMounted(
  () => {
    getData()
  }
)

const getData = () => {
  _this.$rest.get('/auth/PermissionTree/viewRoleOwnedPermissions', { roleId: props.roleId, roleCode: props.roleCode }).then(data => {
    const resetData = initialData(data)
    state.dataSource = [].concat(resetData)
    state.flatData = getFlatData([].concat(resetData))
    if (data) {
      state.loading = false
    }
  })
}
const handleUpChecked = (key, curV, preV) => {
  const targetObj = minusChecks(removeComma(preV.join(',')), removeComma(curV.join(',')))
  const newData = initialData(updateDataSource(state.dataSource[0], key, curV, targetObj))
  const selectedList = getCheckedNode(newData)
  state.dataSource = [newData]
  state.selectedTreeNode = selectedList
}
const saveData = () => {
  if (state.selectedTreeNode.length) {
    const newData = {
      roleId: props.roleId,
      roleCode: props.roleCode,
      permits: state.selectedTreeNode
    }
    _this.$openLoading()
    _this.$rest.post('/auth/PermissionTree/relateRoleWithPermissions', newData).then(() => {
      _this.$Notify.success('保存成功')
      _this.$closeLoading()
    }).catch((e) => {
      _this.$Notify.error(e.message);
      _this.$closeLoading();
    })
  } else {
    _this.$Notify.success('没有数据要保存')
  }
}
const _renderNodeTitle = (item, keyNode, level) => {
  if (level !== 'per_one') {
    const value = setCheckBox(item.value)
    const indeterminate = item.value.indeterminate
    return (
            <span key={keyNode} onClick={e => e.stopPropagation()}>
                {item.value.name}
                <span>
                    <span
                        style={{
                          display: 'inline-block',
                          height: '23px',
                          lineHeight: '20px',
                          marginLeft: '20px',
                          paddingLeft: '3px',
                          borderRadius: '3px',
                          border: '1px solid rgb(204,204,204)',
                          background: 'rgb(251,251,251)'
                        }}
                    >
                        <CheckedBox
                            key={value}
                            checkedV={value}
                            indeterminate={indeterminate}
                            upCheckedValues={(curV, preV) => handleUpChecked(keyNode, curV, preV)}
                        />
                    </span>
                </span>
            </span>
    )
  }
  return item.value.name
}

const _renderTreeNode = (dataS, level) => {
  return dataS && dataS.map((item) => {
    const style = item.style ? item.style.color.split('#')[1] : 'unset'
    const keyNode = item.value.rank
    const _nodeTitle = _renderNodeTitle(item, keyNode, level)
    if (item.children && item.children.length > 0) {
      return (
                <TreeNode
                    {...item}
                    title={_nodeTitle}
                    key={keyNode}
                    dataRef={item}
                >
                    {_renderTreeNode(item.children, 'per_two')}
                </TreeNode>
      )
    }
    return (
            <TreeNode
                {...item}
                children={undefined}  // eslint-disable-line
                title={_nodeTitle}
                key={keyNode}
                dataRef={item}
                class={`${_prefix}-tree-treeNode-set${style}`}
            />
    )
  })
}
const _renderRoleToPrivilegeList = () => {
  return (
        <Spin spinning={state.loading} tip='正在获取数据，请稍后...'>
            <Button type='primary' onClick={saveData} style={{ marginLeft: '10px' }}>
                保存数据
            </Button>
            <div>
                <Tree>
                    {_renderTreeNode(state.dataSource)}
                </Tree>
            </div>
        </Spin>
  )
}

</script>
<style lang="less">
</style>
