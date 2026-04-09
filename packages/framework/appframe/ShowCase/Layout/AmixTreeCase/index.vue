<!--
 * @Author: xhan4
 * @Date: 2022-04-20 17:15:00
 * @LastEditTime: 2022-04-20 17:24:09
 * @LastEditors: xhan4
 * @Description:
-->
<template>
  <component :is='_renderAmixTreeCase'/>
</template>

<script lang="jsx" setup>
import {AmixTree} from "@amix/components"


let _this  = getCurrentInstance().proxy
_this.treeData = [
  {
    key: 'key 0',
    title: 'parent 0 ',
    data: [{key: 'key-0'}],
    children: [
      {
        key: 'parent 0-0',
        title: 'parent 0-0',
        data: {key: 'key-0-0'},
        children: []
      },
      {
        key: 'key 0-1',
        title: 'parent 0-1',
        data: {key: 'key-0-1'},
        children: []
      },
      {
        key: 'key 0-2',
        title: 'parent 0-2',
        data: {key: 'key-0-2'},
        children: []
      }
    ]
  },
  {
    key: 'key 1',
    title: 'parent 1',
    data: {key: 'key-1'},
    children: [
      {
        key: 'key 1-0',
        title: 'parent 1-0',
        data: {key: 'key-1-0'},
        children: [
          {
            key: 'key 1-0-0',
            title: 'parent 1-0-0',
            data: {key: 'key-1-0-0'},
            children: []
          }
        ]
      },
      {
        key: 'key 1-1',
        title: 'parent 1-1',
        data: {key: 'key-1-1'},
        children: []
      },
      {
        key: 'key 1-2',
        title: 'parent 1-2',
        data: {key: 'key-1-2'},
        children: []
      }
    ]
  }
]
_this.treeInfo = null

const onDelete = (treeNodeProps) => {
  alert(`${langData.base.appframe.common.delete}${treeNodeProps.key}`)
}

const ready = (treeInfo) => {
  _this.treeInfo = treeInfo
}

const _renderAmixTreeCase = () => {
  const componentsI18n = langData.base.src.components
  const contextMenuList = [
    {
      key: 'upgrade',
      menuName: componentsI18n.upgrade,
      disabled: (nodeProps) => {
        return !nodeProps.__parentTreeNode.__parentTreeNode
      },
      onClickHandle: (nodeProps) => {
      }
    },
    {
      key: 'downgrade',
      menuName: componentsI18n.downgrade,
      disabled: (nodeProps) => {
        return nodeProps.__parentTreeNode.children.length === 1
      },
      onClickHandle: () => {
      }
    },
    {
      key: 'moveUp',
      menuName: componentsI18n.moveUp,
      visible: (nodeProps) => {
        return true
      },
      disabled: (nodeProps) => {
        return nodeProps.__parentTreeNode.children[0] === nodeProps
      },
      onClickHandle: (nodeProps) => {
        const children = nodeProps.__parentTreeNode.children
        const index = children.findIndex((child) => {
          return nodeProps.key === child.key
        })
        if (index > 0) {
          children[index] = children[index - 1]
          children[index - 1] = nodeProps
          _this.treeInfo.refresh()
        }
      }
    },
    {
      key: 'moveDown',
      menuName: componentsI18n.moveDown,
      disabled: (nodeProps) => {
        return (
            nodeProps.__parentTreeNode.children[
            nodeProps.__parentTreeNode.children.length - 1
                ] === nodeProps
        )
      },
      onClickHandle: (nodeProps) => {
        const children = nodeProps.__parentTreeNode.children
        const index = children.findIndex((child) => {
          return nodeProps.key === child.key
        })
        if (index > -1 && index < children.length - 1) {
          children[index] = children[index + 1]
          children[index + 1] = nodeProps
          _this.treeInfo.refresh()
        }
      }
    },
    {
      key: 'rename',
      menuName: componentsI18n.rename,
      onClickHandle: (nodeProps) => {
        _this.treeInfo?.renameTreeNode?.(
            nodeProps,
            (oldNodeProps, {newName}, renameSuccessCallBack) => {
              nodeProps.title = newName
              renameSuccessCallBack && renameSuccessCallBack()
            }
        )
      }
    },
    {
      key: 'addSonDirectory',
      menuName: componentsI18n.addSubDirectory,
      onClickHandle: (nodeProps) => {
      }
    },
    {
      key: 'delete',
      menuName: componentsI18n.delete,
      onClickHandle: (nodeProps) => {
        _this.treeInfo.deleteTreeNode(nodeProps)
      }
    }
  ]
  return (
      <div style={{height: 'calc(100vh - 120px)'}}>
        <AmixTree
            amixTreeData={_this.treeData}
            onDelete={(treeNodeProps) => {
              onDelete(treeNodeProps)
            }}
            ready={ready}
            contextMenuList={contextMenuList}
        />
      </div>
  )
}

</script>

<style lang="less">

</style>
