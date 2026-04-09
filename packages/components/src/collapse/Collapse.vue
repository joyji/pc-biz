<template>
  <component :is="_renderCollapse"></component>
</template>
<script setup lang="jsx">
import {Collapse} from 'ant-design-vue'
import Icon from '../icon'

const COMPONENT_NAME = 'RoCollapse'
defineOptions({
  name: COMPONENT_NAME,
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const attrs = useAttrs()
const props = defineProps({
  filedSets: {
    type: Array
  },
  //是否流程页面
  isWorkflow: {
    type: Boolean
  },
  //该元素到父元素顶部的距离
  offsetTop: {
    type: String
  },
  //该元素到父元素左边的距离
  offsetLeft: {
    type: String
  },
  //锚点是否在流程的右侧
  navigationRight: {
    type: Boolean
  },
  //锚点是否在流程的左侧
  navigationLeft: {
    type: Boolean
  }
})
const collapseDom = ref(null)
const {proxy} = getCurrentInstance()
const _this = proxy
const heigtStyle = `${_prefix}-collapse-custom-collapse-${layoutSize}`

onMounted(() => {
  _renderAnchor(props)
})
watch(() => props, (newProps, oldProps) => {
  if (newProps.filedSets !== oldProps.filedSets) {
    _renderAnchor(newProps)
  }
}, {deep: true})
const _getAnchorType = () => {
  // todo navigationRight、navigationLeft context
  // if (props.navigationRight || this.context.navigationRight) {
  if (props.navigationRight) {
    return 'right'
    // } else if (navigationLeft || this.context.navigationLeft) {
  } else if (props.navigationLeft) {
    return 'left'
  }
  return ''
}
const _renderAnchor = (props) => {
  const type = _getAnchorType()
  if (props.isWorkflow && type) {
    /* eslint-disable */
    _this.$renderAnchor('workflow', props.fieldSets, null, collapseDom.value, type, props.offsetTop, props.offsetLeft);
  }
};

const _renderCollapse = () => {
  return <div
      ref={collapseDom}
      class={`${_prefix}-collapse-custom-collapse-container ${_prefix}-card-container`}
      style={{border: 'none', boxShadow: 'none'}}
  >
    <Collapse
        {...attrs}
        bordered={false}
        class={`${heigtStyle} ${_prefix}-collapse-custom-collapse`}
        expandIcon={({isActive}) =>
            <Icon
                class={`${_prefix}-collapse-custom-collapse-expand-icon`}
                type={isActive ? 'Icon-Card-Unfold' : 'Icon-Card-Fold'}
                {...props}
                {...attrs}
            />
        }
    >
      {_this.$slots.default && _this.$slots.default()}
    </Collapse>
  </div>
}

</script>
<style lang="less">
@import url('./style/index.less');
</style>
