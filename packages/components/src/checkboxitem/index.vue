<template>
   <component :is="_renderCheckboxitem"></component>
</template>

<script setup lang="jsx">
import { Checkbox } from 'ant-design-vue'
import { getComponentLangData } from '../../utils/lang';
import { objectFuncs } from '@amix/tools';
const {filterProps} = objectFuncs;

const COMPONENT_NAME = 'RoCheckboxItem'
defineOptions({
  name: COMPONENT_NAME,
})

const { valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const { proxy } = getCurrentInstance()
const _this = proxy
const props = defineProps({
  //作为value的字段
  optionField: {
    type: String,
    default: 'code'
  },
  //作为label的字段
  optionName: {
    type: String,
    default: 'name'
  },
  //自定义样式
  style: {
    type:Object
  },
  //是否是只读文本
  reading: {
    type:Boolean
  },
  //是否只读
  readOnly: {
    type:Boolean
  },
  //是否禁用
  disabled: {
    type:Boolean
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type:Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type:String
  },
  //组件的值
  value: {
    type:[String,Boolean]
  },
  //包含禁用字段的可选项数据源
  optionDisabled: {
    type:Boolean
  },
  //改变组件的值时触发事件
  onChange: {
    type:Function
  }
})
const attrs = useAttrs()
const state = reactive({
  value: props.value
})

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      state.value = newValue
    }
  }
)

const handleChange = (e) => {
  state.value = e.target.checked
  props.onChange && props.onChange(e.target.checked)
}
const _renderCheckboxitem = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  if (props.reading) {
    return (
      !props.isTable && !state.value
        ? <div class={`${_prefix}-under-line-${readingInfoUnderLine}`} style={{ color: 'rgba(150,150,150,0.4)' }}>{valueHolder}</div>
        : <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{state.value ? getComponentLangData().isInter : getComponentLangData().noInter}</div>
    )
  }
  return (
      <Checkbox
        {...filterProps(props,['onChange'])}
        {...attrs}
        style={props.style || null}
        onChange={handleChange}
        checked={state.value}
        disabled={props.readOnly || props.disabled}
      >
        {_this.$slots.default && _this.$slots.default()}
      </Checkbox>
  )
}
</script>

<style lang="less">

</style>
