<template>
    <component :is="_renderCurrency" />
</template>
<script setup lang="jsx">
import { Input } from 'ant-design-vue'
import numeral from 'numeral'
import { objectFuncs } from "@amix/tools"

const COMPONENT_NAME = 'RoCurrency'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const currencyReg = /(?!^[-\d\.][\d,\.]*)[^\d\.,]/g
const { filterProps } = objectFuncs
const props = defineProps({
  //小数位数
  decimalDigits: {
    type: Number,
    default: 2
  },
  //乘数
  multiplier: {
    type: Number,
    default: 1
  },
  //是否为客户模式
  customer: {
    type: Boolean,
    default: false
  },
  //输入框占位符
  placeholder: {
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
  //前缀组件对象
  compPrefix: {
    type:Object
  },
  //后缀，可以是字符串或对象
  suffix: {
    type:[String, Object]
  },
  //自定义样式
  style: {
    type:Object
  },
  //组件的数据模板
  item: {
    type:Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type:Boolean
  },
  //组件的值
  value: {
    type:[Number,String]
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type:String
  },
  //失去焦点时的回调函数
  onBlur: {
    type:Function
  },
  //值改变时的回调函数
  onChange: {
    type:Function
  },
  //值改变时的回调函数（用于内部处理）
  onValueChange: {
    type:Function
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type:Function
  },
  max:Number,
  min:Number
})
const getDecimalDigits = (value) => {
  const newValue = value || 2
  let result = ''
  for (let i = 0; i < newValue; i++) {
    result = result + '0'
  }
  return result
}
const { proxy } = getCurrentInstance()
const _this = proxy
let currencyThis = {}
currencyThis.roDecimalDigits = props.decimalDigits < 0 ? 2 : props.decimalDigits
currencyThis.roMultiplier = props.multiplier < 0 ? 1 : props.multiplier
currencyThis.isOnComposition = false
numeral.nullFormat('N/A')
const showValue = (props.value === null || props.value === '') ? 'N/A' : currencyThis.roDecimalDigits==0?numeral(props.value / currencyThis.roMultiplier).format('0,0'):numeral(props.value / currencyThis.roMultiplier).format('0,0.' + getDecimalDigits(currencyThis.roDecimalDigits))
const state = reactive({
  value: showValue !== 'N/A' ? showValue : null
})
watch(
  () => [props.decimalDigits, props.multiplier, props.value],
  (
    [newDecimalDigits, newMultiplier, newValue],
    [oldDecimalDigits, oldMultiplier, oldValue]
  ) => {
    if (newDecimalDigits !== oldDecimalDigits) {
      currencyThis.roDecimalDigits = newDecimalDigits < 0 ? 2 : newDecimalDigits
    }
    if (newMultiplier !== oldMultiplier) {
      currencyThis.roMultiplier = newMultiplier < 0 ? 1 : newMultiplier
    }
    if (newValue !== oldValue) {
      numeral.nullFormat('N/A')
      const showValue = (newValue === null || newValue === '')
        ? 'N/A'
        : currencyThis.roDecimalDigits==0?numeral(newValue / currencyThis.roMultiplier).format('0,0'):numeral(newValue / currencyThis.roMultiplier).format('0,0.' + getDecimalDigits(currencyThis.roDecimalDigits))
      state.value = showValue !== 'N/A' ? showValue : null
    }
  }
)

const getDecimalDigitsFocus = (value, flag) => {
  const newValue = value || 2
  let result = ''
  if (parseInt(flag)) {
    for (let i = 0; i < newValue; i++) {
      result = result + '0'
    }
  }
  return result
}
const handleCurrencyChange = (e) => {
  let data = e.target.value.toString().replace(currencyReg, '');
  if(props.max!==undefined&&data>props.max){
        return 
    }
    if(props.min!==undefined&&data<props.min){
        return 
    }
  if(parseFloat(data)>100_000_000_000){
    return 
  }
  if (!currencyThis.isOnComposition) {
    state.value = e.target.value.toString().replace(currencyReg, '')
  } else {
    state.value = e.target.value
  }
}

const handleComposition = (e) => {
  if (e.type === 'compositionend') {
    currencyThis.isOnComposition = false
    if (navigator.userAgent.indexOf('Chrome') > -1) {
      handleCurrencyChange(e)
    }
    return
  }
  currencyThis.isOnComposition = true
}

const handleCurrencyBlur = (e) => {
  if (e.target.value === '' || e.target.value === 'N/A' || e.target.value === 'NaN') {
    props.onBlur && props.onBlur(null)
    props.onChange && props.onChange(null)
    props.onValueChange && props.onValueChange(null)
    // props.setFormState && props.setFormState(props.item.code, null)
  } else {
    let showValue = ''
    if(currencyThis.roDecimalDigits==0){
      showValue = numeral(e.target.value).format('0,0') 
    }else{
      showValue = numeral(e.target.value).format('0,0.' + getDecimalDigits(currencyThis.roDecimalDigits))

    }
    state.value = showValue !== 'N/A' && showValue!=='NaN'? showValue : ''
    const numberValue = numeral(showValue).multiply(currencyThis.roMultiplier).value()
    props.onBlur && props.onBlur(numberValue)
    props.onChange && props.onChange(numberValue)
    props.onValueChange && props.onValueChange(numberValue)
    // props.setFormState && props.setFormState(props.item.code, numberValue)
  }
}

const handleCurrencyFocus = (e) => {
  
  state.value = (e.target.value !== 'N/A' && e.target.value !== '') ? currencyThis.roDecimalDigits==0?e.target.value:numeral(e.target.value).format('0.' + getDecimalDigitsFocus(currencyThis.roDecimalDigits, e.target.value.split('.')[1])) : null
}

const _renderCurrency = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  const limitedLength = props.item && props.item.limitedLength > 0 ? (props.item.limitedLength).toString() : ''
  const readStyle = props.readOnly ? _prefix + '-readonly-input' : null
  if (props.reading) {
    return (
      !props.isTable && !state.value
        ? <div class={`${_prefix}-under-line-${readingInfoUnderLine}`}>
                        <span style={{ color: 'rgba(150,150,150,0.5)' }}>{`${props.compPrefix || ''}${valueHolder}`}</span>
                        <span style={{ paddingLeft: '8px', color: 'rgba(0,0,0,0.7)' }}>{props.suffix || ''}</span>
                    </div>
        : <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`} style={{ display: props.customer ? 'inline-block' : 'block', textDecoration: props.customer ? 'underline' : 'unset' }}>
                        {`${props.compPrefix || ''}${state.value && state.value!=0 ? state.value : valueHolder}`}<span style={{ color: 'rgba(0,0,0,0.7)', marginLeft: '10px' }}>{props.suffix || ''}</span>
                    </div>
    )
  }
  let value = state.value;
  if(!props.suffix){
      if(props.readOnly){
        let retStyle = {
      paddingBottom: '10px',
      height: 'auto',
      lineHeight: '22px',
      paddingTop: '10px',
      whiteSpace: 'nowrap',
      wordWrap: 'break-word'
    }
        if(state.value){
        return <div
                  style={retStyle} class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine} ${_prefix}-info-readOnly-input ${_prefix}-input-medium ant-input-affix-wrapper ant-input-affix-wrapper-disabled ${_prefix}-readonly-input`}>
                {`${props.compPrefix || ''}${state.value ? state.value : ''}`}
                <span style={{marginLeft: '10px'}}>{typeof props.suffix === 'string' ? props.suffix : '' || ''}</span>
              </div>
      }else{
        return  <div
                style={retStyle} class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine} ${_prefix}-info-readOnly-input ${_prefix}-input-medium ant-input-affix-wrapper ant-input-affix-wrapper-disabled ${_prefix}-readonly-input`}>
              {`${props.compPrefix || ''}${valueHolder}${typeof props.suffix === 'string' ? props.suffix : '' || ''}`}
            </div>
      }
      }
    }

  return (
            <Input
                {...filterProps(props, ['compPrefix', 'decimalDigits', 'reading', 'isTable', 'allowspace', 'addressParentCom', 'item', 'onChange', 'setFormState'])}
                style={props.style || null}
                class={`${_prefix}-input-align ${_prefix}-input-${layoutSize} ${readStyle}`}
                value={value}
                onClick={e=>e.stopPropagation()}
                onChange={handleCurrencyChange}
                onBlur={handleCurrencyBlur}
                onFocus={handleCurrencyFocus}
                addonBefore={props.compPrefix}
                addonAfter={props.suffix}
                prefix=''
                suffix=''
                placeholder={props.placeholder || '0.00'}
                disabled={props.readOnly}
                maxLength={parseInt(limitedLength || limitedLength>=14?14:limitedLength)||14}
                autoComplete='off'
                onCompositionstart = {handleComposition}
                onCompositionupdate = {handleComposition}
                onCompositionend = {handleComposition}
            />
  )
}
</script>
<style lang="less">
 @import url('./style/index.less');
</style>
