<template>
  <component :is="_renderYearMonthPicker"/>
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import {DatePicker, Input} from 'ant-design-vue'
import {Icon} from '..'
import { objectFuncs } from '@amix/tools';
import { getCompLocale } from '../../utils/locale';

const { filterProps } = objectFuncs

const COMPONENT_NAME = 'RoYearMonthPicker'
defineOptions({
  name: COMPONENT_NAME
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})

const {MonthPicker} = DatePicker

const props = defineProps({
  format: {
    type: String,
    default: 'YYYY-MM'
  },
  value:String,
  locale: String,
  valuenullholder: String,
  onChange: Function,
  onValueChange: Function,
  reading: Boolean,
  readOnly: Boolean,
  placeholder: String,
  style: Object,
  isTable: Boolean,
  item: Object,
  setFormState: Function,
  disabledcontainer: {
    type: Boolean,
    default: true
  },
  containerId: String,
  className: String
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
/* eslint-disable */
const handleMillisecondValue = (value) => {
  const lo = props.locale || "zh";
  return (value && dayjs(value).locale(lo)) || null;
};

const handleFormatDate = (value) => {
  return (value && value.toDate().getTime()) || null;
};

const handleMonthChange = (e) => {
  const lo = props.locale || "zh";
  const date = handleFormatDate(e);
  state.value = date && dayjs(date).locale(lo);
  props.onChange && props.onChange(e && e.format(props.format));
  props.onValueChange && props.onValueChange(e && e.format(props.format));
  // props.setFormState && props.setFormState(props.item.code, e && e.format(props.format));
};
/* eslint-disable */

const _renderYearMonthPicker = () => {
  const valueHolder = props.valuenullholder
      ? props.valuenullholder
      : valueNullHolder;
  if (props.reading) {
    return !props.isTable && !state.value ? (
        <div
            style={{color: "rgba(150,150,150,0.4)"}}
            class={`${_prefix}-under-line-${readingInfoUnderLine}`}
        >
          {valueHolder}
        </div>
    ) : state.value ? (
        <div
            class={`${_prefix}-under-line-${
                !props.isTable && readingInfoUnderLine
            }`}
        >
          {dayjs(new Date(state.value)).format(props.format)}
        </div>
    ) : (
        ""
    );
  } else if (props.readOnly) {
    return (
        <Input
            readOnly={props.readOnly}
            placeholder={props.placeholder}
            style={props.style || null}
            class={props.readOnly ? `${_prefix}-readonly-input` : null}
            suffix={<Icon type="Icon-Form-DatePicker-Nomal1" style={{color: "rgba(0,0,0,.25)"}}/>}
            value={
              state.value && dayjs(new Date(state.value)).format(props.format)
            }
        />
    );
  } else {
    return (
        <MonthPicker
            placeholder="Select month"
            {...filterProps(props, ['onChange'])}
            {...attrs}
            style={props.style}
            value={handleMillisecondValue(state.value)}
            onChange={handleMonthChange}
            class={`${_prefix}-datepicker-${layoutSize} ${props.className}`}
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
};
</script>
<style lang="less" scoped>
@import url('./style/index.less');
</style>
