<template>
  <component :is='render'></component>
</template>
<script setup lang='jsx'>
const COMPONENT_NAME = 'RoAnchorCollapse'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
const props = defineProps({
  //后端配置的文件模块
  fieldSets: {
    type:Array
  },
  //锚点是否在页面右侧
  navigationRight: {
    type:Boolean
  },
  //锚点是否在页面左侧
  navigationLeft: {
    type:Boolean
  },
  //是否是流程
  isWorkflow: {
    type:Boolean
  },
  //锚点距离顶部的位置
  offsetTop: {
    type:Number
  },
  //锚点距离左部的位置
  offsetLeft: {
    type:Number
  }
})

const collapseRef = ref(null)

watch(() => props.fieldSets, () => {
  _renderAnchor()
})

onMounted(() => {
  _renderAnchor()
})

const _getAnchorType = () => {
  if (props.navigationRight) {
    return 'right'
  } else if (props.navigationLeft) {
    return 'left'
  }
  return ''
}

const _renderAnchor = () => {
  const type = _getAnchorType()
  if (props.isWorkflow && type) {
    const dom = collapseRef.value
   // 添加延迟渲染导航:解决fieldset未渲染完毕，⽆法获取到dom节点渲染导航
   setTimeout(() => {
      _this.$renderAnchor('workflow', props.fieldSets, null, dom, type, props.offsetTop, props.offsetLeft)
    },500)
  }
}
const render = () => {
  const heightStyle = `${_prefix}-collapse-custom-collapse-${layoutSize}`
  return (
    <div
      ref={collapseRef}
      class={`${_prefix}-collapse-custom-collapse-container`}
      style={{ border: 'none', boxShadow: 'none' }}
    >
      <div class={`${heightStyle} ${_prefix}-collapse-custom-collapse `}>
        {_this.$slots.default && _this.$slots.default()}
      </div>
    </div>
  )
}

</script>

<style lang='less'>
@import "./style/index.less";
</style>
