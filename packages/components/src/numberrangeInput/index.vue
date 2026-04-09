<template>
    <component :is="_renderNumberRangeInput"/>
</template>

<script setup lang="jsx">
import { Input, Popover } from 'ant-design-vue'
import { NumberInput } from '../index'
import { getComponentLangData } from '../../utils/lang';
import { onMounted, onBeforeUnmount, onUnmounted } from 'vue';

const COMPONENT_NAME = 'RoNumberRangeInput'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const InputGroup = Input.Group

const props = defineProps({
  //后缀
  suffix: {
    type:String
  },
  //占位符
  placeholder: {
    type:String
  },
  InputStyle: Object,
  decimalDigits: String,
  item: Object,
  readOnly: Boolean,
  value: Array,
  changeValue:Array,
  onChange: Function,
  max:Number,
  multiplier:Number,
  min:Number,
})
const attrs = useAttrs()
const state = reactive({
  v0: props.value && props.value[0],
  v1: props.value && props.value[1],
  visible0:false,
  visible1:false
})

const ninput0 = ref(null);
const ninput1 = ref(null);

const timeout = 3000;
let timer0,timer1;

watch(
  () => props.changeValue,
  (newValue, oldValue) => {
    if (newValue && (JSON.stringify(oldValue) !== JSON.stringify(newValue))) {
      state.v0 = newValue[0]
      state.v1 = newValue[1]
    }
    if (!newValue) {
      state.v0 = undefined
      state.v1 = undefined
    }
  }
)

onUnmounted(()=>{
  clearTimeout(timer0);
  clearTimeout(timer1);
})

const handleChange0 = (value) => {
  //特殊处理输入0 的时候，不能录入的问题
  if(value===0){
    value='0';
  }
  state.v0 = value
  if(value !==null && state.v1 !==null && value > state.v1){
    state.v0 = state.v1;
    state.visible0 = true;
    ninput0.value.setValue(state.v0);
    timer0 = setTimeout(()=>{
      state.visible0 = false;
      //因为这里输入的是数字 如果直接!v 当v=0的情况下会返回true 导致onChange获取到空的数组  所以修改为v==null
      const tempArray = [state.v0, state.v1].some(v => v==null) ? [] : [state.v0, state.v1]
      props.onChange && props.onChange(tempArray)
    },timeout)
  }else{
    const tempArray = [state.v0, state.v1].some(v => v==null) ? [] : [state.v0, state.v1]
    props.onChange && props.onChange(tempArray)
  }
  
}

const handleChange1 = (value) => {
  state.v1 = value
  if(value !==null && state.v0 !==null && value < state.v0){
    state.v1 = state.v0;
    state.visible1 = true;
    ninput1.value.setValue(state.v1);
    timer0 = setTimeout(()=>{
      state.visible1 = false;
      //因为这里输入的是数字 如果直接!v 当v=0的情况下会返回true 导致onChange获取到空的数组  所以修改为v==null
      const tempArray = [state.v0, state.v1].some(v => v==null) ? [] : [state.v0, state.v1]
      props.onChange && props.onChange(tempArray)
    },timeout)
  }else{
    //因为这里输入的是数字 如果直接!v 当v=0的情况下会返回true 导致onChange获取到空的数组  所以修改为v==null
    const tempArray = [state.v0, state.v1].some(v => v==null) ? [] : [state.v0, state.v1]
    props.onChange && props.onChange(tempArray)
  }
}

const _renderNumberRangeInput = () => {
  const limitedLength = props.item && props.item.limitedLength > 0 ? (props.item.limitedLength).toString() : ''
  return (
      <InputGroup
        {...props}
        {...attrs}
        compact
        class={`${_prefix}-number-range-input`}
      >
       <Popover content={getComponentLangData().targetInputValueShouldNotBiggerThanLatter} visible={state.visible0} overlayClassName={`${_prefix}-number-range-input-popover`}>
      <NumberInput
          readOnly={props.readOnly}
          style={{ width: '150px', textAlign: 'center', borderRight: '1px solid #d9d9d9', ...props.InputStyle }}
          placeholder={props?.placeholder?.[0] || props.placeholder}
          onChange={handleChange0}
          value={state.v0}
          addonBefore={_prefix}
          addonAfter={props.suffix}
          decimalDigits={props.decimalDigits}
          item={props.item}
          ref={ninput0}
          suffix={props.suffix}
          max={props.max}
          multiplier={props.multiplier}
          min={props.min}
        />
       </Popover>
        <Input
          style={{ width: '30px', height: '27px', borderTop: '1px solid #d9d9d9', borderBottom:'1px solid #d9d9d9', pointerEvents: 'none', backgroundColor: '#fff' }}
          placeholder="~"
          disabled
          maxLength={limitedLength}
        />
       <Popover content={getComponentLangData().targetInputValueShouldNotLesserThanFirst} visible={state.visible1} overlayClassName={`${_prefix}-number-range-input-popover`}>
        <NumberInput
          readOnly={props.readOnly}
          style={{ width: '150px', textAlign: 'center', ...props.InputStyle }}
          placeholder={props?.placeholder?.[1] || props.placeholder}
          onChange={handleChange1}
          value={state.v1}
          addonBefore={_prefix}
          addonAfter={props.suffix}
          decimalDigits={props.decimalDigits}
          item={props.item}
          ref={ninput1}
          suffix={props.suffix}
          max={props.max}
          min={props.min}
          multiplier={props.multiplier}

        />
       </Popover>
      </InputGroup>
  )
}
</script>

<style lang="less">
  @import url('./style/index.less');
</style>
