<template>
    <component :is='render'></component>
</template>
<script setup lang="jsx">
import * as components from '../../index'
import { Input } from 'ant-design-vue'
import NumberRangeInput from './NumberRangeInput'

const props = defineProps({
  colItem: { type: Object, default: () => ({ name: '', code: '' }) },
  dictItem: { type: Object},
  initialValues: { type: Object, default: () => ({}) },
  onChange:Function
})
const state = reactive({
  options:props.dictItem?props.dictItem:[]
})

const searchType = ref(props.initialValues[props.colItem.code]?.__opt)
const widget = props.colItem.elementUIHint.editStyle
let ComItem = components[widget]
let params = {item: props.colItem}
if (searchType.value === 'Range') {
  if (widget === 'DatePicker') {
    const _format = props.colItem.elementUIHint.dataFormat === 'Time' ? 'HH:mm:ss' : props.colItem.elementUIHint.dataFormat === 'DateTime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD'
    const _picker = props.colItem.elementUIHint.dataFormat === 'Time' ? 'TimePicker' : props.colItem.elementUIHint.dataFormat === 'DateTime' ? 'showTime' : 'date'
    params = { ...params, format: _format, picker: _picker }
    if (_picker !== 'TimePicker') {
      params.format = 'YYYY-MM-DD'
      ComItem = components.DateRangePicker
    }
  }
  if (widget === 'YearMonthPicker') {
    params = { ...params, format: 'YYYY-MM', picker: 'month' }
    ComItem = components.MonthRangePicker
  }
  if (['Double', 'Integer'].includes(props.colItem.dataType)) {
    params = { item: props.colItem, style: { width: 'calc(100% - 90px)' }, decimalDigits: props.colItem.decimalDigits }
    ComItem = NumberRangeInput
  }
}
watch(()=>props.dictItem,(newValues,oldValues)=>{
  state.options = newValues
},{
  deep:true
})
const render = () => {
  return (
        <>
            <FormItem
                style={{ lineHeight: 1 }}
                label={<div style={{width: '120px'}}>{props.colItem.name}</div>}
                labelCol={{
                style: {flex: `0 132px`}
              }}
                 name={`${props.colItem.code}.value`}
                rules={[{
                  validator: (_) => {
                    console.log(props.initialValues[props.colItem.code])
                    let v = props.initialValues[props.colItem.code];
                    if (searchType.value === 'Range' && ['Double', 'Integer'].includes(props.colItem.dataType) && v?.value) {
                      if (v.value.every(item => item) && v.value[0] > v.value[1]) {
                        return Promise.reject(new Error('范围检索初始值不能大于结束值'))
                      }
                    }
                    return Promise.resolve()
                  }
                }]}
            >

                        <ComItem
                            {...params}
                            options={state.options}
                            item={{...params.item,elementUIHint:{...params.item.elementUIHint,textAlign:'left'}}}
                            value={props.initialValues[props.colItem.code]?.value}
                            size='medium'
                            style={{ width: '100%' }}
                            onChange={(value) => {
                              //字符类型，去掉空格
                              if(value && typeof(value)=="string"){
                                value= value?.trim();                                
                              } 
                              props.initialValues[props.colItem.code].value = value;
                              props.onChange && typeof(props.onChange)=='function' && props.onChange(props.colItem.code,value)
                            }}
                            changeOnSelect={true}
                        />
            </FormItem>
        </>
  )
}
</script>
