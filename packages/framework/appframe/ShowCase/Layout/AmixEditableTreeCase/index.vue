<!--
 * @Author: xhan4
 * @Date: 2022-04-20 17:00:29
 * @LastEditTime: 2022-04-21 10:49:45
 * @LastEditors: xhan4
 * @Description: AmixEditableTreeCase
-->
<template>
  <component :is='_renderAmixEditableTreeCase'/>
</template>

<script lang="jsx" setup>
import {AmixEditableTree, HorizontalSplit} from "@amix/components"


let _this  = getCurrentInstance().proxy
const treeReady = (treeInfo) => {
  _this.treeInfo = treeInfo
}

const instanceTreeReady = (treeInfo) => {
  _this.instanceTreeInfo = treeInfo
}

const deleteSuccessFunc = (listNodeId) => {
  _this.$Notify.success('删除成功:' + listNodeId)
}

const initBusinessCatalog = () => {
  _this.$rest.post('/cmon/catalog/initBusinessInstanceCatalogue', {
    category: 'EXAMPLE_SPV',
    objectId: '0001'
  }).then(() => {
    _this.instanceTreeInfo.refresh()
  })
}

const _renderAmixEditableTreeCase = () => {
  return (
      <HorizontalSplit defaultSplitWidth={[50, 50]}>
        <div style={{marginTop: 24}}>
          <div>业务配置目录</div>
          <AmixEditableTree
              ready={treeReady}
              directoryParam={{
                category: 'EXAMPLE_SPV'
              }}
              deleteSuccessFunc={deleteSuccessFunc}
              deleteConfirmMsg={'是否删除？(自定义删除确认提示)'}
              defaultSelectFirstSelectableNode={true}
          />
        </div>
        <div>
          <Button onClick={initBusinessCatalog}>初始化业务实例目录</Button>
          <div>
            业务实例目录
          </div>
          <AmixEditableTree
              ready={instanceTreeReady}
              directoryParam={{
                objectType: 'EXAMPLE_SPV',
                objectId: '0001'
              }}
              deleteSuccessFunc={deleteSuccessFunc}
              defaultSelectFirstSelectableNode={false}
          />
        </div>
      </HorizontalSplit>
  )
}
</script>

<style lang="less">

</style>
