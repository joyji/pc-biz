<template>
    <component :is="_renderTextRange"/>
</template>

<script setup lang="jsx">
import { Input } from 'ant-design-vue'

const COMPONENT_NAME = 'RoTextRange'
defineOptions({
  name: COMPONENT_NAME
})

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
  //值改变时的回调函数
  onChange: {
    type:Function
  }
})
const attrs = useAttrs()
const state = reactive({
  v0: props.value && props.value[0],
  v1: props.value && props.value[1]
})

watch(() => props.value,
  (newValue, oldValue) => {
    if (newValue && (newValue !== oldValue)) {
      state.v0 = newValue[0]
      state.v1 = newValue[1]
    }
  }
)

const handleChange0 = (e) => {
  const value = e.target.value || ''
  state.v0 = value
  props.onChange && props.onChange([value, state.v1])
}

const handleChange1 = (e) => {
  const value = e.target.value || ''
  state.v1 = value
  props.onChange && props.onChange([state.v0, value])
}

const _renderTextRange = () => {
  const limitedLength = props.item && props.item.limitedLength > 0 ? props.item.limitedLength : ''
  return (
      <InputGroup
        {...props}
        {...attrs}
        compact
      >
        <Input
          style={{ width: '150px', textAlign: 'center', ...props.InputStyle }}
          placeholder={props?.placeholder[0] || props.placeholder}
          onChange={handleChange0}
          value={state.v0}
          addonBefore={props.compPrefix}
          addonAfter={props.suffix}
          prefix=''
          suffix=''
          maxLength={limitedLength}
        />
        <Input
          style={{ width: '30px', height: '32px', borderLeft: 0, pointerEvents: 'none', backgroundColor: '#fff' }}
          placeholder="~"
          disabled
          maxLength={limitedLength}
        />
        <Input
          style={{ width: '150px', textAlign: 'center', ...props.InputStyle, borderLeft: 0 }}
          placeholder={props?.placeholder[1] || props.placeholder}
          onChange={handleChange1}
          value={state.v1}
          addonBefore={props.compPrefix}
          addonAfter={props.suffix}
          prefix=''
          suffix=''
          maxLength={limitedLength}
        />
      </InputGroup>
  )
}
</script>

<style lang="less">

</style>
