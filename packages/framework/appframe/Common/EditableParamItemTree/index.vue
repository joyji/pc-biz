<!--
 * @Author: rhuang
 * @Date: 2022-05-06 10:04:39
 * @LastEditTime: 2023-12-08 10:28:01
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import EditableTreeList from './EditableTreeList'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  title: String,
  btnTitle:String,
  paramCode: String,
  reloadTree: Function
})
_this.titleTitle = props.title ? props.title : langData.base.appframe.common.editTreeGraph
_this.paramCodeThis = props.paramCode
const openEditableTree = () => {
  if (_this.paramCodeThis === 'DataFromPackTree' || _this.paramCodeThis === 'DictCategoryTree') {
    _this.$Modal.info({
      title: langData.base.appframe.common.warmPrompt,
      content: langData.base.appframe.common.accordingToTheConfigurationOfTheTemplateAndDataDictionaryHasBeenMovedToTheToolAmixBuilder
    })
  } else {
    _this.$openModal(<EditableTreeList paramCode={_this.paramCodeThis}/>, {
      title: _this.title,
      defaultButton: false,
      refresh: props.reloadTree
    })
  }
}

const render = () => {
  let btn=_this.$slots.button?_this.$slots.button():
        <>
        <Icon type="Icon-Btn-Edit"/>
        {props.btnTitle ||  langData.base.appframe.common.editTreeGraph}
        </>
  return (
      <div>
        <a onClick={() => openEditableTree()}>
          {btn}          
        </a>
      </div>
  )
}
</script>
<style lang="">

</style>
