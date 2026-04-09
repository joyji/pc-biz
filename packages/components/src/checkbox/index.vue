<template>
     <component :is="_renderCheckBox"/>
</template>
<script setup lang="jsx">
import { Checkbox } from 'ant-design-vue'
import {listener} from "@amix/tools";

const COMPONENT_NAME = 'RoCheckBoxGroup'
defineOptions({
  name: COMPONENT_NAME,
})

const { valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const CheckboxGroup = Checkbox.Group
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
  //组件的模板数据
  item: {
    type: Object,
    default: () => {}
  },
  //组件的值
  value: {
    type:[String, Array]
  },
  //改变组件的值时触发事件
  onChange: {
    type:Function
  },
  //自定义样式
  style: {
    type:Object
  },
  //可选项数据源
  options: {
    type:Object
  },
  //是否只读
  readOnly: {
    type:Boolean
  },
  //是否是只读文本
  reading: {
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
  //包含禁用字段的可选项数据源
  optionDisabled: {
    type:Array
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type:Function
  }
})

let value = props.value || []
if (typeof props.value === 'string') value = props.value.split(',').filter(v => !!v)
const state = reactive({
  value
})

const checkboxRef = ref(null)

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      if (typeof newValue === 'string') {
        state.value = newValue.split(',')
      } else {
        state.value = newValue || []
      }
    }
  }
)

const getDictName = (options, value) => {
  const dic = options && options.filter(ob => ob[props.optionField] === value)[0]
  return dic && dic[props.optionName]
}

const dataFormat = (data) => {
    let newData = [];
    if (data && data[0] instanceof Object) {
      data.filter(i=>i.status!=='0').forEach((item) => {
        
        const newItem = {
          label: item[props.optionName],
          value: item[props.optionField],
        };
        if(props.optionDisabled && props.optionDisabled.includes(item[props.optionField])) {
          newItem.disabled = true;
        }
        newData.push(newItem);
      });
    } else {
     newData = [...(data || [])];
    }
    return newData;
  };
const handleGroupChange = (value) => {
    state.value = value;
    props.onChange && props.onChange((state.value || []).filter(v => !!v).join(','));
    // props.item.onNoValidateChange && props.item.onNoValidateChange({[props.item.code]: (value || []).filter(v => !!v).join(',')});
    // props.setFormState&&props.setFormState(props.item.code,(value || []).filter(v => !!v).join(','));
  };
const _renderCheckBox=()=>{
    const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
    if (props.reading) {
      const nameArr = state.value
        .map(item => getDictName(props.options, item)).filter(value => !!value);
      return (
        !props.isTable && nameArr.length === 0 ?
          <div class={`${_prefix}-under-line-${readingInfoUnderLine}`} style={{color:'rgba(150,150,150,0.4)'}}>{valueHolder}</div>
          :
          <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{(nameArr && nameArr.toString()||valueHolder)}</div>
      );
    }
    return (
      <CheckboxGroup
        ref={checkboxRef}
        style={props.style || null}
        value={state.value}
        options={dataFormat(props.options)}
        onChange={handleGroupChange}
        disabled={props.readOnly || props.disabled}
      />
    );
  }
</script>
<style lang="less">

</style>
