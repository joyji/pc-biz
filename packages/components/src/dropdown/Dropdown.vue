<template>
    <component :is="_renderDropDown"/>
</template>
<script setup lang="jsx">
import { Menu, Dropdown } from 'ant-design-vue'

const COMPONENT_NAME = 'RoDropdown'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  //菜单
  overlay: {
    type:Object
  },
  //可选项数据源
  options: {
    type: Array,
    default: () => []
  },
  //指定可选项名称字段
  optionName: {
    type:String
  },
  //指定可选项标识字段，作用等效于主键
  optionField: {
    type:String
  },
  //指定禁用字段的数组
  optionDisabled:{
    type:String
  },
  //点击事件
  onClick: {
    type:Function
  }
})
const attrs = useAttrs()
const { proxy } = getCurrentInstance()
const _this = proxy
const handleMenuClick = e => {
  props.onClick && props.onClick(e)
}

const renderOptionItem = () => {
  const children = []
  if (props.options[0] instanceof Object) {
    for (let i = 0; i < props.options.length; i++) {
      children.push(
          <Menu.Item
            key={props.options[i][props.optionField]}
            disabled={props.optionDisabled && props.optionDisabled.includes(props.options[i][props.optionField])}
          >
            { props.options[i][props.optionName] }
          </Menu.Item>
      )
    }
  } else {
    for (let i = 0; i < props.options.length; i++) {
      children.push(
          <Menu.Item
            key={props.options[i]}
            disabled={props.optionDisabled && props.optionDisabled.includes(props.options[i])}
          >
            { props.options[i] }
          </Menu.Item>
      )
    }
  }
  return children
}
/* eslint-disable */

const _renderDropDown=()=> {
    const menu =
      <Menu onClick={handleMenuClick}>
        { renderOptionItem() }
      </Menu>


    return (
      <Dropdown
        overlay={menu}
        {...props}
        {...attrs}
      >
      {_this.$slots.default&&_this.$slots.default()}
      </Dropdown>
    );
  }
</script>
<style lang="less">

</style>
