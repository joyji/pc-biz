<template>
   <component :is="_renderNodeTable" />
</template>
<script setup lang="jsx">
import { Input, TreeSelect } from 'ant-design-vue'
const { TreeNode } = TreeSelect
const props = defineProps({
  data: Array,
  cardKey: String,
  type: String
})
const state = reactive({
  value: '',
  dropKey: '',
  dragKey: ''
})
onMounted(
  () => {
    if (props.type === 'edit') {
      _getCatalogName(props.data, props.cardKey)
      state.dragKey = props.cardKey
    }
  }
)

const _handleChange = (e) => {
  state.value = e.target.value.trim()
}
const _handleSelect = (value, node, extra) => {
  state.dropKey = node.props.eventKey
}
const _getCatalogName = (data, key) => {
  for (let i = 0; i < data.length;) {
    if (data[i].catalogId === key) {
      state.value = data[i].catalogName
      break
    } else {
      if (!data[i].children) {
        i++
      } else {
        _getCatalogName(data[i].children, key)
        i++
      }
    }
  }
}

const renderTreeNode = (data, key) => {
  return data.map(item => {
    if (item.isFile !== 'Y' || item.children !== '') {
      if (item.key === key) {
        return <TreeNode value={item.title} title={item.title} key={item.key} disabled>
                    </TreeNode>
      } else {
        return <TreeNode value={item.title} title={item.title} key={item.key}>
                        {item.children !== '' && renderTreeNode(item.children, key)}
                    </TreeNode>
      }
    }
  })
}
const _renderNodeTable = () => {
  return (
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>列表名称</span>
                    <Input value={state.value} onChange={_handleChange} style={{ width: '80%' }} />
                </div>
                {props.type === 'edit' && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
                    <span>移动到</span>
                    <TreeSelect
                        showSearch
                        style={{ width: '80%' }}
                        dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                        placeholder="请选择要移动到的节点"
                        onSelect={_handleSelect}
                    >
                        {renderTreeNode(props.data, props.cardKey)}
                    </TreeSelect>
                </div>}
            </div>
  )
}
</script>
<style lang="">

</style>
