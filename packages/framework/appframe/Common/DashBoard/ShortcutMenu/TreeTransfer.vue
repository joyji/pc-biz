<!--
 * @Author: rhuang
 * @Date: 2022-05-17 09:13:33
 * @LastEditTime: 2022-05-18 11:09:11
 * @LastEditors: rhuang
 * @Description: TreeTransfer
-->
<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {ConfigProvider, Transfer, Tree} from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'

const {TreeNode} = Tree
const props = defineProps({
  targetKeys: Array,
  dataSource: Array
})
const attrs = useAttrs()
const state = reactive({
  targetKeys: props.targetKeys,
  transferDataSource: [],
  // 以下为树搜索框配置
  expandedKeys: [],
  searchValue: '',
  autoExpandParent: true,
  selectedKeys: []
})
const _this = getCurrentInstance().proxy

watch(() => props.dataSource, (newDataSource, oldDataSource) => {
  if (newDataSource.length !== oldDataSource.length) {
    flatten(newDataSource)
  }
})
watch(() => props.targetKeys, (newTargetKeys, oldTargetKeys) => {
  if (newTargetKeys.length !== oldTargetKeys.length) {
    state.targetKeys = newTargetKeys
  }
})
const flatten = (list = []) => {
  list.forEach(item => {
    state.transferDataSource.push(item)
    flatten(item.children)
  })
}

// selectedKeys 选中项
const isChecked = (selectedKeys, eventKey) => {
  return selectedKeys.indexOf(eventKey) !== -1
}

const loop = (data, searchValue, checkedKeys = []) => {
  return data.map((item) => {
    const index = item.title.indexOf(searchValue)
    const beforeStr = item.title.substr(0, index)
    const afterStr = item.title.substr(index + searchValue.length)
    const title =
        index > -1
            ? (
                <span>
                    {beforeStr}
                  <span style={{color: '#f50'}}>{searchValue}</span>
                  {afterStr}
                </span>
            )
            : (<span>{item.title}</span>)
    if (item.children.length !== 0) {
      if (item.url === '' || item.url === null) {
        return (
            <TreeNode key={item.key} title={title} checkable={false} selectable={false}>
              {loop(item.children, searchValue, checkedKeys)}
            </TreeNode>
        )
      } else {
        return (
            <TreeNode key={item.key} title={title} disabled={checkedKeys.includes(item.key)}>
              {loop(item.children, searchValue, checkedKeys)}
            </TreeNode>
        )
      }
    }
    if (item.url === '' || item.url === null) {
      return <TreeNode disabled={checkedKeys.includes(item.key)} key={item.key} title={title}/>
    } else {
      return <TreeNode disabled={checkedKeys.includes(item.key)} key={item.key} title={title}/>
    }
  })
}

// 穿梭框左边 树的搜索框
const handleSearch = (dir, value) => {
  // value 搜索框输入的值
  if (dir === 'left') {
    state.expandedKeys = value === ''
        ? []
        : state.transferDataSource
            .map(item => {
              if (item.title.indexOf(value) > -1) {
                return getParentKey(item.key, props.dataSource)
              }
              return null
            })
            .filter((item, i, self) => item && self.indexOf(item) === i)
    state.searchValue = value
    state.autoExpandParent = true
  }
}

const getParentKey = (key, tree) => {
  let parentKey
  for (let i = 0; i < tree.length; i++) {
    const node = tree[i]
    if (node.children) {
      if (node.children.some(item => item.key === key)) {
        parentKey = node.key
      } else if (getParentKey(key, node.children)) {
        parentKey = getParentKey(key, node.children)
      }
    }
  }
  return parentKey
}

const onExpand = expandedKeys => {
  state.expandedKeys = expandedKeys
  state.autoExpandParent = false
}

const render = () => {
  return (
      <ConfigProvider locale={zhCN}>
        <Transfer
            {...props}
            {...attrs}
            targetKeys={state.targetKeys}
            dataSource={state.transferDataSource}
            class="tree-transfer"
            render={item => item.title}
            titles={['', '快捷菜单项']}
            showSearch
            showSelectAll={true}
            onSearch={handleSearch}
            listStyle={{
              height: '450px',
              overflow: 'auto',
              minWidth: '180px',
              placeholder: '搜索'
            }}
        >
          {({direction, onItemSelect, selectedKeys}) => {
            if (direction === 'left') {
              const checkedKeys = [...selectedKeys, ...state.targetKeys]
              return (
                  <Tree
                      blockNode
                      checkable
                      checkStrictly
                      defaultExpandAll
                      checkedKeys={checkedKeys}
                      onCheck={(_, {node: {props: {eventKey}}}) => {
                        onItemSelect(eventKey, !isChecked(checkedKeys, eventKey))
                      }}
                      onSelect={(_, {node: {props: {eventKey}}}) => {
                        onItemSelect(eventKey, !isChecked(checkedKeys, eventKey))
                      }}
                      onExpand={onExpand}
                      expandedKeys={state.expandedKeys}
                      autoExpandParent={state.autoExpandParent}
                  >
                    {loop(props.dataSource, state.searchValue, state.targetKeys)}
                  </Tree>
              )
            }
          }}
        </Transfer>
      </ConfigProvider>
  )
}
</script>
<style lang='less'>
</style>
