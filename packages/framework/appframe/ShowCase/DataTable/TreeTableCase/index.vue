<!--
 * @Author: rhuang
 * @Date: 2022-03-21 10:19:50
 * @LastEditTime: 2022-03-30 11:31:22
 * @LastEditors: rhuang
 * @Description: TreeTableCase
-->
<template>
  <div>
    <component :is='render'></component>
  </div>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const expand = () => {
  _this.voList.expand('A10-30')
}
const collapse = () => {
  _this.voList.collapse('A10-30')
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.showCase.unfold,
    onClick: expand
  }, {
    name: langData.base.appframe.showCase.packUp,
    onClick: collapse
  }])
}
const render = () => {
  return (
      <div>
        <TreeTable
            pageSize={30}
            dataFormId="system-MenuList"
            keyAttribute="id"
            parentAttribute="parentMenu"
            toggleAttribute="id"
            formReady={formReady}
            // 是否默认展开全部
            expandAll
            // 关闭点击单元格收起
            toggleAttributeCell={false}
            isTreeSelected={true}
            selectionType={'multiple'}
        />
      </div>
  )
}

</script>
<style lang="">

</style>
