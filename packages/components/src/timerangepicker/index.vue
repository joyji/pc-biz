<template>
  <component :is="_renderTimeRangePicker"/>
</template>

<script setup lang="jsx">
import dayjs from 'dayjs'
import {Divider, TimePicker} from 'ant-design-vue'
import {objectFuncs} from "@amix/tools"

const COMPONENT_NAME = 'RoTimeRangePicker'
defineOptions({
  name: COMPONENT_NAME
})

const {filterProps} = objectFuncs
const {valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  //自定义日期格式
  format: {
    type: String,
    default: 'HH:mm:ss'
  },
  //组件的值
  value: {
    type: String
  },
  //是否只读文本
  reading: {
    type: Boolean
  },
  //输入框占位符
  placeholder: {
    type: String
  },
  //是否只读
  readOnly: {
    type: Boolean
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
  },
  //值改变时的回调函数
  onChange: {
    type: Function
  },
  //值改变时的回调函数
  onValueChange: {
    type: Function
  }
})
const splitValueF = (value) => {
  if (!value) {
    return {
      start: '',
      end: ''
    }
  }
  return {
    start: value.split('-')[0],
    end: value.split('-')[1]
  }
}

let splitValue = splitValueF(props.value)
const state = reactive({
  value: props.value,
  startTime: splitValue.start,
  endTime: splitValue.end
})

watch(
    () => props.value,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        splitValue = splitValueF(newValue)
        state.value = newValue
        state.startTime = splitValue.start
        state.endTime = splitValue.end
      }
    }
)

const handleMillisecondValue = (value) => {
  return (value && dayjs(value, props.format)) || null
}

const handleStartChange = (e) => {
  state.startTime = e && e.format(props.format)
  props.onChange && props.onChange(e && e.format(props.format) + '-' + state.endTime)
  props.onValueChange && props.onValueChange(e && e.format(props.format) + '-' + state.endTime)
}

const handleEndChange = (e) => {
  state.startTime = e && e.format(props.format)
  props.onChange && props.onChange(e && state.startTime + '-' + e.format(props.format))
  props.onValueChange && props.onValueChange(e && state.startTime + '-' + e.format(props.format))
}

const _renderTimeRangePicker = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  const placeHolder = !props.placeholder ? ['start time', 'end time'] : props.placeholder
  if (props.reading) {
    return (
        !props.isTable && !state.value
            ? <div class={`${_prefix}-under-line-${readingInfoUnderLine}`} style={{color: 'rgba(150,150,150,0.4)'}}>
              {valueHolder}
            </div>
            : state.value
                ? <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>
                  {`${state.startTime} - ${state.endTime}`}
                </div>
                : ''
    )
  } else {
    return (
        <div class={`${_prefix}-timerange`}>
          <TimePicker
              placeholder={placeHolder[0]}
              {...filterProps(props, ['style'])}
              disabled={props.readOnly || false}
              value={handleMillisecondValue(state.startTime)}
              onChange={handleStartChange}
          />
          <Divider type='horizontal'/>
          <TimePicker
              placeholder={placeHolder[1]}
              {...filterProps(props, ['style'])}
              disabled={props.readOnly || false}
              value={handleMillisecondValue(state.endTime)}
              onChange={handleEndChange}
          />
        </div>
    )
  }
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
