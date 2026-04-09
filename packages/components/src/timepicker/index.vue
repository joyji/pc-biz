<template>
  <component :is="_renderTimePicker"/>
</template>

<script setup lang="jsx">
import dayjs from 'dayjs'
import {Input, TimePicker} from 'ant-design-vue'
import {Icon} from '..'

const COMPONENT_NAME = 'RoTimePicker'
defineOptions({
  name: COMPONENT_NAME
})
const {valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  //自定义日期格式
  format: {
    type: String,
    default: 'HH:mm:ss'
  },
  //是否只读文本
  reading: {
    type: Boolean
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //输入框占位符
  placeholder: {
    type: String
  },
  //自定义样式
  style: {
    type: Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String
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

const handleMillisecondValue = (value) => {
  return (value && dayjs(value, props.format)) || null
}

const handleTimeChange = (e) => {
  state.value = e && e.format(props.format)
  props.onChange && props.onChange(e && e.format(props.format))
  props.onValueChange && props.onValueChange(e && e.format(props.format))
}

const _renderTimePicker = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  if (props.reading) {
    return (
        !props.isTable && !state.value
            ? <div class={`${_prefix}-under-line-${readingInfoUnderLine}`} style={{color: 'rgba(150,150,150,0.4)'}}>
              {valueHolder}
            </div>
            : state.value ? <div
                class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{dayjs(new Date(state.value)).format(props.format)}</div> : ''
    )
  } else if (props.readOnly) {
    return (
        <Input
            readOnly={props.readOnly}
            placeholder={props.placeholder}
            style={props.style || null}
            class={props.readOnly ? `${_prefix}-readonly-input` : null}
            suffix={<ClockCircleOutlined style={{color: 'rgba(0,0,0,.25)'}}/>}
            value={state.value && dayjs(new Date(state.value)).format(props.format)}
        />
    )
  } else {
    return (
        <TimePicker
            placeholder="Select time"
            {...props}
            {...attrs}
            value={handleMillisecondValue(state.value)}
            onChange={handleTimeChange}
        />
    )
  }
}
</script>

<style lang="less">

</style>
