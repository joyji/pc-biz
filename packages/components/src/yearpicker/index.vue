<template>
  <component :is="_renderYearPicker"/>
</template>

<script setup lang="jsx">
import dayjs from 'dayjs'
import {DatePicker, Input} from 'ant-design-vue'
import {Icon} from '..'
import { getCompLocale } from '../../utils/locale';
import { filterProps } from '@amix/tools/src/object';

const COMPONENT_NAME = 'RoYearPicker'
defineOptions({
  name: COMPONENT_NAME
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  format: {
    type: String,
    default: 'YYYY'
  },
  locale: String,
  reading: Boolean,
  readOnly: Boolean,
  placeholder: String,
  style: Object,
  isTable: Boolean,
  valuenullholder: String,
  disabledcontainer: {
    type: Boolean,
    default: true
  },
  containerId: String,
  onChange: Function,
  onValueChange: Function,
  onPanelChange: Function,
  onOpenChange: Function,
  value:String,
})
const attrs = useAttrs()
const state = reactive({
  value: props.value,
  mode: 'year',
  open: props.open || false
})
// 思路
// 1、点击input框边框效果，右边有日历小图标，聚焦弹出，失去焦点 关闭
// 2、点击时弹出日期年份的框，开始年份~结束年份，先根据当前时间获取到当前年份，默认盒子是三行三列，将当前日期显示在最中间，默认选中
// 3、当用户点击开始年份，弹出选择的日期绑定input，结束年份也一样
watch(
    () => props.value,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        state.value = newValue
      }
    }
)

const handleMillisecondValue = (value) => {
  const lo = props.locale || 'zh'
  return (value && dayjs(value).locale(lo)) || null
}

const handleFormatDate = (value) => {
  return (value && value.toDate().getTime()) || null
}

const handleYearChange = (e) => {
  const lo = props.locale || 'zh'
  const date = handleFormatDate(e)
  state.value = date && dayjs(date).locale(lo)
  props.onChange && props.onChange(e && e.format(props.format))
  props.onValueChange && props.onValueChange(e && e.format(props.format))
}
/* eslint-disable */

const handlePanelChange = (value, mode) => {
  state.mode = mode
  handleYearChange(value);
  props.onPanelChange && props.onPanelChange(value, mode)
};

const handleOpenChange = (open) => {
  state.mode = 'year';
  state.open = open;
  props.onOpenChange && props.onOpenChange(open);
};

const _renderYearPicker = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
  if (props.reading) {
    return (
        !props.isTable && !state.value ?
            <div style={{color: 'rgba(150,150,150,0.4)'}} class={`${_prefix}-under-line-${readingInfoUnderLine}`}>
              {valueHolder}
            </div>
            :
            state.value ? <div
                class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{dayjs(new Date(props.value)).format(props.format)}</div> : ''
    );
  } else if (props.readOnly) {
    return (
        <Input
            readOnly={props.readOnly}
            placeholder={props.placeholder}
            style={props.style || null}
            class={props.readOnly ? `${_prefix}-readonly-input` : null}
            suffix={<Icon type="Icon-Form-DatePicker-Nomal1" style={{color: 'rgba(0,0,0,.25)'}}/>}
            value={state.value && dayjs(new Date(state.value)).format(props.format)}
        />
    );
  } else {
    return (
        <DatePicker
            {...filterProps(props, ['onChange'])}
            {...attrs}
            style={props.style}
            picker={state.mode}
            open={state.open}
            size={layoutSize === 'small' ? 'small' : 'default'}
            value={handleMillisecondValue(state.value)}
            onChange={handleYearChange}
            onOpenChange={handleOpenChange}
            onPanelChange={handlePanelChange}
            locale={getCompLocale()}
            getPopupContainer={props.disabledcontainer ? null :
                triggerNode => {
                  if (props.containerId) {
                    return document.getElementById(props.containerId);
                  }
                  return triggerNode.parentNode;
                }}
        />
    );
  }
}
</script>

<style lang="less" scoped>
@import url('./style/index.less');
</style>
