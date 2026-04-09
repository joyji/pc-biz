<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">
import { Dropdown, Menu } from 'ant-design-vue'

const COMPONENT_NAME = 'RoAutoSearch'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, dataTableAutoSearch, _prefix } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  overlayList: Array,
  onClickItem: Function,
  overlayItemNum: Number,
  visible: {
    type: Boolean,
    default: true
  },
  operationElement: Object
})
const _renderDropdownMenu = () => {
  const menuItem = []
  if (props.overlayList && Array.isArray(props.overlayList)) {
    const itemLength = props.overlayList.length > props.overlayItemNum ? props.overlayItemNum : props.overlayList.length
    for (let i = 0; i < itemLength; i++) {
      menuItem.push(
                <Menu.Item
                    key={Math.uuid()}
                    onClick={() => props.onClickItem && props.onClickItem(props.overlayList[i])}
                >
                    {props.overlayList[i]}
                </Menu.Item>
      )
    }
  }
  return menuItem
}
const render = () => {
  const menu = props?.overlayList?.length > 0 ? (
        <Menu>
          {_renderDropdownMenu()}
        </Menu>
  ) : null
  const dropdownVisible = dataTableAutoSearch ? props.visible : false
  return (
        <>{
            dropdownVisible
              ? <Dropdown
                    overlayclass={`${_prefix}-autosearch-dropdown`}
                    overlay={menu}
                // getPopupContainer={node => node.parentNode}
                >
                    {props.operationElement}
                </Dropdown>
              : props.operationElement
        }</>
  )
}
</script>
<style lang="less">
@import url("./style/index.less");
</style>
