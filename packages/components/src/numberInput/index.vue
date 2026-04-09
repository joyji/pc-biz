<template>
  <component :is="renderNumberInput"/>
</template>
<script setup lang="jsx">
import {Input} from 'ant-design-vue'
import numeral from 'numeral'
import classnames from 'classnames'
import {objectFuncs} from "@amix/tools"

const COMPONENT_NAME = 'RoNumberInput'
defineOptions({
  name: COMPONENT_NAME,
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})

const {filterProps} = objectFuncs
const numReg = /(?!^[-\d.][\d.]*)[^\d.]/g
const props = defineProps({
  //是否使用自定义样式（默认表单设置的样式）
  customer: {
    type: Boolean,
    default: false
  },
  //输入框占位符
  placeholder: {
    type: String,
    default: ''
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //前缀组件对象
  compPrefix: {
    type: String
  },
  //后缀，可以是字符串或对象
  suffix: {
    type: [String, Object]
  },
  //自定义样式
  style: {
    type: Object
  },
  //组件的数据模板
  item: {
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
  //小数位数
  decimalDigits: {
    type: Number
  },
  //最大长度
  maxLength: {
    type: Number
  },
  //乘数
  multiplier: {
    type: Number,
    default: 1
  },
  //失去焦点时的回调函数
  onBlur: {
    type: Function
  },
  //值改变时的回调函数
  onChange: {
    type: Function
  },
  //值改变时的回调函数（用于内部处理）
  onValueChange: {
    type: Function
  },
  //组件的值
  value: {
    type: [String, Number]
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type: Function
  },
  max:Number,
  min:Number
})
const {proxy} = getCurrentInstance()
const _this = proxy
let numberInputThis = {}
numberInputThis.roDecimalDigits = props.decimalDigits < 0 ? 2 : props.decimalDigits
numberInputThis.roMultiplier = props.multiplier < 0 ? 1 : props.multiplier

const getDecimalDigits = (value) => {
  const newValue = value || (props.item?.dataType === 'Double' ? 2 : 0)
  let result = ''
  for (let i = 0; i < newValue; i++) {
    result = result + '0'
  }
  return result
}
numeral.nullFormat('N/A')
const showValue = (props.value === null || props.value === '')
    ? 'N/A'
    : numeral((props.value / numberInputThis.roMultiplier).toString().substr(0, props.maxLength))
        .format('0.' + getDecimalDigits(numberInputThis.roDecimalDigits))
const state = reactive({
  value: showValue !== 'N/A' ? showValue : ''
})

watch(
    () => [props.decimalDigits, props.multiplier, props.value, props.maxLength],
    ([newDecimalDigits, newMultiplier, newValue, newMaxLength], [oldDecimalDigits, oldMultiplier, oldValue, oldMaxLength]) => {
      if (newDecimalDigits !== oldDecimalDigits) {
        numberInputThis.roDecimalDigits = newDecimalDigits < 0 ? 2 : newDecimalDigits
      }
      if (newMultiplier !== oldMultiplier) {
        numberInputThis.roMultiplier = newMultiplier < 0 ? 1 : newMultiplier
      }
      if (newValue !== oldValue || newMaxLength !== oldMaxLength) {
        const showValue = (newValue === null || newValue === '')
            ? 'N/A'
            : numeral((newValue / numberInputThis.roMultiplier).toString().substr(0, newMaxLength))
                .format('0.' + getDecimalDigits(numberInputThis.roDecimalDigits))
        state.value = showValue !== 'N/A' && showValue!=='NaN' ? showValue : ''
      }
    }
)

const handleNumberChange = (e) => {
  let value = numberInputThis.isOnComposition?e.target.value:e.target.value.toString().replace(numReg, '')
    if(props.max!==undefined&&value>props.max){
        return 
    }
    if(props.min!==undefined&&value<props.min){
        return 
    }
    state.value = value
  
}

const handleComposition = (e) => {
  if (e.type === 'compositionend') {
    numberInputThis.isOnComposition = false
    if (navigator.userAgent.indexOf('Chrome') > -1) {
      handleNumberChange(e)
    }
    return
  }
  numberInputThis.isOnComposition = true
}

const handleNumberBlur = (e) => {
  if (e.target.value === '') {
    props.onBlur && props.onBlur(null)
    props.onChange && props.onChange(null)
    props.onValueChange && props.onValueChange(null)
    // props.setFormState && props.setFormState(props.item.code, null)
  } else {
    const showValue = numeral(e.target.value.toString().substr(0, props.maxLength)).format('0.' + getDecimalDigits(numberInputThis.roDecimalDigits))
    state.value = showValue !== 'N/A' && showValue!=='NaN' ? showValue : ''
    // let numberValue = Number(showValue.replace(numReg, ''));
    // numberValue = NumberOpt.accMul(numberValue, this.multiplier);
    const numberValue = numeral(showValue).multiply(numberInputThis.roMultiplier).value()
    props.onChange && props.onChange(numberValue)
    props.onBlur && props.onBlur(numberValue)
    props.onValueChange && props.onValueChange(numberValue)
    // props.setFormState && props.setFormState(props.item.code, numberValue)
    // console.log({ event: e, text: showValue, value: textValue });
  }
}

const renderNumberInput = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  const limitedLength = props.item && props.item.limitedLength > 0 ? (getCharNum(state.value, props.item.limitedLength)).toString() : ''
  const align = props.item && props.item.elementUIHint && props.item.elementUIHint.textAlign
  const classes = classnames({
    [`${_prefix}-readonly-input`]: props.readOnly,
    [`${_prefix}-input-${align ? align.toLowerCase() : 'left'}`]: true,
    [`${_prefix}-input-${layoutSize}`]: true,
    [`${_prefix}-inputNumber`]:true
  })
  if (props.reading) {
    return (
        !props.isTable && (state.value === '' || state.value === null)
            ? <div class={`${_prefix}-under-line-${readingInfoUnderLine}`}>
              <span style={{color: 'rgba(150,150,150,0.4)'}}>{`${props.compPrefix || ''}${valueHolder}`}</span>
              <span style={{paddingLeft: '8px', color: 'rgba(0,0,0,0.7)'}}>{`${props.suffix || ''}`}</span>
            </div>
            : <div style={{
              display: props.customer ? 'inline-block' : 'block',
              textDecoration: props.customer ? 'underline' : 'unset'
            }} class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>
              {`${props.compPrefix || ''}${((props.item && props.item.dataType && props.item.dataType === 'Integer') ? state.value.toString().split('.')[0] : state.value)||valueHolder}`}
              <span style={{color: 'rgba(0,0,0,0.7)', marginLeft: '10px'}}>{props.suffix || ''}</span>
            </div>
    )
  }
  let placeHolderNum;
  if (props.decimalDigits) {
    placeHolderNum = '0.' + Math.pow(10, 2).toLocaleString('zh-CN').replace(/,/g, '').slice(1);
  } else {
    placeHolderNum = '0'
  }
  let value = state.value
  if(props.readOnly){
    value = state.value||valueHolder
  }
  return (
      <Input
          {...filterProps(props, ['reading', 'isTable', 'item', 'setFormState', 'onChange','onBlur'])}
          style={props.style || null}
          class={classes}
          onChange={handleNumberChange}
          value={value}
          onBlur={handleNumberBlur}
          addonBefore={props.compPrefix}
          addonAfter={props.suffix}
          prefix=''
          suffix=''
          placeholder={props.placeholder || placeHolderNum}
          maxLength={parseInt(limitedLength || 9999)}
          disabled={props.readOnly}
          autoComplete='off'
          onCompositionStart={handleComposition}
          onCompositionUpdate={handleComposition}
          onCompositionEnd={handleComposition}
      />
  )
}
const getCharNum = (value, length) => {
  return value && value.indexOf('.') !== -1 ? length + 1 : length
}
const setValue = (value) =>{
  state.value = value
}
defineExpose({
  setValue
})
</script>
<style lang="less">
@import url('./style/index.less');
</style>
