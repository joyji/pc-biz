<template>
  <component :is="renderDatePicker"/>
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import { DatePicker, Input } from 'ant-design-vue'
import { CalendarOutlined } from '@ant-design/icons-vue';
import { objectFuncs } from "@amix/tools"
import { getCompLocale } from '../../utils/locale'

const COMPONENT_NAME = 'RoDatePicker'
defineOptions({
  name: COMPONENT_NAME,
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const {filterProps} = objectFuncs
const props = defineProps({
  //自定义日期格式
  format: {
    type: String,
    default: 'YYYY-MM-DD'
  },
  //是否是只读文本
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
  },
  //后缀
  suffix: {
    type: String
  },
  //searchdatepicker为'true'时，宽度默认301px
  searchdatepicker: {
    type: String
  },
  //本地化
  locale: {
    type: String
  },
  //组件的模板数据
  item: {
    type: Object
  },
  //组件的值
  value: {
    type: String
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type: Function
  },
  //自定义样式名
  className: {
    type: String
  },
  //容器的id,用于指定组件作用的父级容器
  containerId: {
    type: String
  },
  //悬浮框弹出时,是否自动调整位置
  disabledcontainer: {
    type: Boolean,
    default: true
  },
  // 监听事件
  onChange: {
    type: Function
  }
})
const attrs = useAttrs()
/* eslint-disable */
const handleMillisecondValue = (value) => {
  const lo = props.locale || 'zh';
  return (value && dayjs(value).locale(lo)) || null;
};
const state = reactive({
  value: props.value && handleMillisecondValue(props.value)
})
watch(
    () => [props.value, props.locale],
    ([newValue, newLocale], [oldValue, oldLocale]) => {
      // console.log(newValue,111);
      if (newValue !== oldValue) {
        state.value = newValue && dayjs(newValue).locale(newLocale || 'zh') || null;
      }
    }
)
/* eslint-disable */
const handleFormatDate = (value) => {
  return (value && value.toDate().getTime()) || null;
};

const handleDateChange = (e) => {
  const lo = props.locale || 'zh';
  let date = handleFormatDate(e);
  state.value = date && dayjs(date).locale(lo)
  const changeValue = e && e.format(props.format)
  nextTick(() => {
    props.onChange && props.onChange(changeValue);
    props.onValueChange && props.onValueChange(changeValue);
  })
 
  // props.setFormState && props.setFormState(props.item.code, changeValue);
};
/* eslint-disable */

const renderDatePicker = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
  const dateStyle = {
    width: '301px'
  };
  const sizeStyle = {
    height: layoutSize === 'small' ? '24px' : '28px',
  }
  if (props.reading) {
    return (
        !props.isTable && !state.value ?
            <div style={{color: 'rgba(150,150,150,0.4)'}} class={`${_prefix}-under-line-${readingInfoUnderLine}`}>
              {valueHolder}
            </div>
            :
            state.value ? <div
                class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{dayjs(new Date(state.value)).format(props.format)}</div> : valueHolder
    );
  } else if (props.readOnly) {
    return (
        <Input
            readOnly={props.readOnly}
            placeholder={props.placeholder}
            style={props.style || null}
            class={props.readOnly ? `${_prefix}-readonly-input ${_prefix}-datepicker-${layoutSize}` : `${_prefix}-datepicker-${layoutSize}`}
            suffix={<CalendarOutlined type="calendar" style={{ color: 'rgba(0,0,0,.25)' }} />}
            value={state.value && dayjs(new Date(state.value)).format(props.format)}
        />
    );
  } else {
    return (
        <div class={props.suffix && `${_prefix}-datepicker-suffer`} style={{width: '100%'}}>
          <DatePicker
              {...filterProps({...props, ...attrs}, ['onChange'])}
              locale={getCompLocale()}
              style={props.searchdatepicker === 'true' ? {...dateStyle, ...props.style, ...sizeStyle} : {...props.style, ...sizeStyle}}
              class={`${_prefix}-datepicker-${layoutSize} ${props.className}`}
              value={state.value}
              onChange={handleDateChange}
              placeholder={props.placeholder || '请选择日期'}
              getPopupContainer={props.disabledcontainer ? null :
                  triggerNode => {
                    if (props.containerId) {
                      return document.getElementById(props.containerId);
                    }
                    return triggerNode.parentNode;
                  }}
          />
          {
            props.suffix && <span class={`${_prefix}-datepicker-addon ant-input-group-addon`}>{props.suffix}</span>
          }
        </div>
    );
  }
}

</script>
<style lang="less">
@import url('./style/index.less');
</style>
