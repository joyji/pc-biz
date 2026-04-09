<template>
  <component :is="_renderRadioBox"/>
</template>
<script setup lang="jsx">
import {Radio} from 'ant-design-vue'
import {listener, objectFuncs} from "@amix/tools";

const COMPONENT_NAME = 'RoRadioBox'
defineOptions({
  name: COMPONENT_NAME
})

const {valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const {addBodyEventListener, removeBodyEventListener} = listener
const {filterProps} = objectFuncs
const RadioGroup = Radio.Group
const props = defineProps({
  //指定可选项标识字段，作用等效于主键
  optionField: {
    type: String,
    default: 'code'
  },
  //指定可选项名称字段
  optionName: {
    type: String,
    default: 'name'
  },
  enableCancel: {
    type: Boolean,
    default: false
  },
  //组件的值
  value: {
    type: String
  },
  //组件的数据模板
  item: {
    type: Object
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //可选项数据源
  options: {
    type: Object
  },
  //自定义样式
  style: {
    type: Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //是否禁用
  disabled: {
    type: Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String
  },
  //改变组件的值时触发事件
  onChange: {
    type: Function
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type: Function
  },
  // 指定禁用字段的数组
  optionDisabled: {
    type: Array
  }
})
const attrs = useAttrs()
const state = reactive({
  value: props.value
})
const radioBoxRef = ref(null)

watch(
    () => props.value,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        state.value = newValue
      }
    }
)

const getDictName = (options, value) => {
  const dic = options && options.filter(ob => ob[props.optionField] === value)[0]
  return dic && dic[props.optionName]
}

const dataFormat = (data) => {
  let newData = []
  if (data && data[0] instanceof Object) {
    data.forEach((item) => {
      const newItem = {
        label: item[props.optionName],
        value: item[props.optionField]
      }
      if (props.optionDisabled && props.optionDisabled.includes(item[props.optionField])) {
        newItem.disabled = true
      }
      newData.push(newItem)
    })
  } else {
    newData = [...(data || [])]
  }
  return newData
}

const handleGroupChange = (e) => {
  let tempValue = null
  if (props.enableCancel && e.target.value === state.value) {
    tempValue = null
  } else {
    tempValue = e.target.value
  }
  state.value = tempValue
  props.onChange && props.onChange(state.value)
  // props.item.onNoValidateChange && props.item.onNoValidateChange({[props.item.code]: tempValue})
  // props.setFormState && props.setFormState(props.item.code, tempValue)
}

//radio支持点击取消功能
const handleClick=(e)=>{
  if(props.enableCancel){
    e.stopPropagation();
    if(e.target.value === state.value){
      state.value = null;
 
      props.onClick &&  props.onClick(state.value)
    }
  }
}

const _renderRadioBox = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
  if (props.reading) {
    return (
        !props.isTable && !state.value ?
            <div class={`${_prefix}-under-line-${readingInfoUnderLine}`}
                 style={{color: 'rgba(150,150,150,0.4)'}}>{valueHolder}</div>
            :
            <div
                class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>{getDictName(props.options, state.value) || valueHolder}</div>
    );
  }
  return (
      <RadioGroup
          ref={radioBoxRef}
          {...filterProps({...props, ...attrs}, ['onChange', 'prefix'])}
          style={props.style || null}
          value={state.value}
          options={dataFormat(props.options)}
          onChange={handleGroupChange}
          onClick={handleClick}
          disabled={props.readOnly || props.disabled}
      />
  );
}
</script>
<style lang="less">

</style>
