<template>
    <component :is="_renderTextRangeInput"/>
</template>
<script setup lang="jsx">
import { Input } from 'ant-design-vue'
import { Text } from '../index'

const COMPONENT_NAME = 'RoTextRangeInput'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const InputGroup = Input.Group

const props = defineProps({
  //前缀组件对象
  compPrefix: {
    type:String
  },
  //后缀
  suffix: {
    type:String
  },
  //输入框占位符
  placeholder: {
    type:String
  },
  //文本样式
  InputStyle: {
    type:Object
  },
  //组件的数据模板
  item: {
    type:Object
  },
  //是否只读
  readOnly: {
    type:Boolean
  }
})
const attrs = useAttrs()
const state = reactive({
  v0: props.value && props.value[0],
  v1: props.value && props.value[1]
})

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue && (newValue !== oldValue)) {
      state.value = newValue
      state.value = newValue
    }
  }
)

const handleChange0 = (value) => {
  state.v0 = value
  props.onChange && props.onChange([value, state.v1])
}

const handleChange1 = (value) => {
  state.v1 = value
  props.onChange && props.onChange([state.v0, value])
}

const _renderTextRangeInput = () => {
  const limitedLength = props.item && props.item.limitedLength > 0 ? (props.item.limitedLength).toString() : ''
  return (
      <InputGroup
        {...props}
        {...attrs}
        compact
        class={`${_prefix}-text-range-input`}
      >
        <Text
          readOnly={props.readOnly}
          style={{ width: '150px', textAlign: 'center', ...props.InputStyle }}
          placeholder={props?.placeholder[0] || props.placeholder}
          onChange={handleChange0}
          value={state.v0}
          addonBefore={props.compPrefix}
          addonAfter={props.suffix}
          item={props.item}
        />
        <Input
          style={{ width: '30px', height: '32px', borderLeft: 0, pointerEvents: 'none', backgroundColor: '#fff' }}
          placeholder="~"
          disabled
          maxLength={limitedLength}
        />
        <Text
          readOnly={props.readOnly}
          style={{ width: '150px', textAlign: 'center', ...props.InputStyle, borderLeft: 0 }}
          placeholder={props?.placeholder[1] || props.placeholder}
          onChange={handleChange1}
          value={state.v1}
          addonBefore={props.compPrefix}
          addonAfter={props.suffix}
          item={props.item}
        />
      </InputGroup>
  )
}
</script>

<style lang="less">
   @import url('./style/index.less');
</style>
