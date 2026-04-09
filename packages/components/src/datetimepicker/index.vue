<template>
   <component :is="_renderDateTimePicker"/>
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import { DatePicker, Input } from 'ant-design-vue'
import { Icon } from '..'
import { objectFuncs } from "@amix/tools"
import { getCompLocale } from '../../utils/locale';

const COMPONENT_NAME = 'RoDateTimePicker'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const { filterProps } = objectFuncs

const props = defineProps({
  //自定义日期格式
  format: {
    type: String,
    default: 'YYYY-MM-DD HH:mm:ss'
  },
  //	本地化
  locale: {
    type:String
  },
  //是否是只读文本
  reading: {
    type:Boolean
  },
  //是否只读
  readOnly: {
    type:Boolean
  },
  //输入框占位符
  placeholder: {
    type:String
  },
  //组件样式
  style: {
    type:Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type:Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type:String
  },
  //改变输入框的值触发事件
  onChange: {
    type:Function
  },
  //弹出框确定按钮的触发事件
  onOk: {
    type:Function
  },
  //改变输入框的值触发事件
  onValueChange: {
    type:Function
  },
  //实例对象
  item: {
    type:Object
  },
  //设置表单状态的函数(内部使用)
  setFormState: {
    type:Function
  },
  //自定义类名
  className: {
    type:String
  },
  value:{
    type:String
  }
})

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
    const lo = props.locale || 'zh';
    return (value && dayjs(value).locale(lo)) || null;
  };

const handleFormatDate = (value) => {
    return (value && value.toDate().getTime()) || null;
  };

const handleTimeChange = (e) => {
    const lo = props.locale || 'zh';
    const date = handleFormatDate(e);
    state.value = date && dayjs(date).locale(lo);
    props.onChange && props.onChange(e && e.format(props.format));
    props.onValueChange && props.onValueChange(e && e.format(props.format));
    // props.setFormState && props.setFormState(props.item.code,e && e.format(props.format))
  };
  /* eslint-disable */

const _onOk = (value) => {
    props.onOk && props.onOk(value);
  };

const _renderDateTimePicker=()=> {
    const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
    if (props.reading) {
      return (
        !props.isTable && !state.value ?
          <div style={{color:'rgba(150,150,150,0.4)'}} class={`${_prefix}-under-line-${readingInfoUnderLine}`}>
            {valueHolder}
          </div>
          :
          state.value ? <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{dayjs(state.value).format(props.format)}</div> : ''
      );
    } else if (props.readOnly) {
      return (
        <Input
          {...filterProps(props,['reading', 'isTable','item','setFormState'])}
          readOnly={props.readOnly}
          placeholder={props.placeholder}
          style={props.style || null}
          class={props.readOnly ? `${_prefix}-readonly-input ${_prefix}-datepicker-${layoutSize}` : `${_prefix}-datepicker-${layoutSize}`}
          suffix={<Icon type="Icon-Form-DatePicker-Nomal1" style={{ color: 'rgba(0,0,0,.25)' }} />}
          value={state.value && dayjs(state.value).format(props.format)}
        />
      );
    } else {
      return (
        <DatePicker
         {...filterProps(props,['reading', 'isTable','item','setFormState', 'onChange'])}
          showTime
          style={props.style}
          class={`${_prefix}-datepicker-${layoutSize} ${props.className}`}
          value={handleMillisecondValue(state.value)}
          onChange={handleTimeChange}
          onOk={_onOk}
          locale={getCompLocale()}
        />
      );
    }
  }
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
