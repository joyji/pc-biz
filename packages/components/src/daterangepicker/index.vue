<template>
    <component :is="_renderRangePicker" />
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import { DatePicker } from 'ant-design-vue'
import { objectFuncs } from "@amix/tools"
import { getCompLocale } from '../../utils/locale';

const COMPONENT_NAME = 'RoDateRangePicker'
defineOptions({
  name: COMPONENT_NAME,
})

const { RangePicker } = DatePicker
const { filterProps } = objectFuncs

const props = defineProps({
  //自定义日期格式
  format: {
    type: String,
    default: 'YYYY-MM-DD'
  },
  //输入框的值
  value: {
   type:Array
  } ,
  //本地化
  locale: {
    type:String
  },
  //实例对象
  item: {
    type:Object
  } ,
  //改变输入框的值触发事件
  onChange: {
    type:Function
  },
  //改变输入框的值触发事件
  onValueChange: {
    type:Function
  },
  //设置表单状态的函数(内部使用)
  setFormState: {
    type:Function
  },
  readOnly:{
    type:Boolean

  }
})
const handleMillisecondValue = (value) => {
  const lo = props.locale || 'zh'
  return (value && dayjs(value).locale(lo)) || null
}

const state = reactive({
  value: props.value && props.value.map((item) => handleMillisecondValue(item))
})

watch(
  () => props.value,
  (newValue, oldValue) => {
    if(!newValue){
      state.value = []
      return;
    }
    if (newValue !== oldValue) {
      state.value = newValue.map((item) => handleMillisecondValue(item))
    }
  }
)

const handleFormatDate = (value) => {
  return (value && value.toDate().getTime()) || null
}

const handleDateChange = (e) => {
  state.value = e
  const valueArray = e && e.map((item, index) => {
    if (index === 0) {
      return `${item.format(props.format)} 00:00:00`
    }
    return `${item.format(props.format)} 23:59:59`
  })
  props.onChange && props.onChange(valueArray)
  props.onValueChange && props.onValueChange(valueArray)
  // props.setFormState && props.setFormState(props.item.code, valueArray)
}
/* eslint-disable */

const _renderRangePicker=()=>{
    return (
      <RangePicker
        {...filterProps(props, ['placeholder', 'onChange','readOnly'])}
        disabled={props.readOnly}
        style={props.style || null}
        value={state.value}
        onChange={handleDateChange}
        locale={getCompLocale()}
      />
    );
}

</script>
<style lang="less">

</style>
