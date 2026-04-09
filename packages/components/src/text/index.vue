<template>
  <component :is="renderText"/>
</template>
<script setup lang="jsx">
import {Input} from 'ant-design-vue'
import classnames from 'classnames'
import {objectFuncs} from "@amix/tools"
import {AssistTooltip} from '..';
import { debounce } from 'lodash-es'
const COMPONENT_NAME = 'RoText'
defineOptions({
  name: COMPONENT_NAME
})

const {filterProps} = objectFuncs
const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  //是否只读
  readOnly: {
    type: Boolean
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //自定义样式
  style: {
    type: Object
  },
  //前缀组件对象
  compPrefix: {
    type: String
  },
  //后缀，可以是字符串或对象
  suffix: {
    type: [Object, String]
  },
  //组件的数据模板
  item: {
    type: Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //输入信息是否允许空格
  allowspace: {
    type: Boolean
  },
  //组件的值
  value: {
    type: [String, Number]
  },
  //输入框占位符
  placeholder: {
    type: String
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String
  },
  //自定义最大长度
  customLength: {
    type: String
  },
  //数据类型
  dataType: {
    type: String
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
  //设置表单状态的函数（内部使用）
  setFormState: {
    type: Function
  },
  disableColor: {
    type: Boolean,
    default: false
  },
  allowClear: {
    type: Boolean,
    default: false
  },
  //回车时间
  onPressEnter:{
    type:Function
  }
})
const state = reactive({
  value: props.value || '',
  secretValue: undefined,
  ifShow: false
})
watch(() => props.value,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        state.value = newValue
      }
    }
)
const _changeType = (value) => {
  let roValue = value
  if (props.dataType === 'number') {
    roValue = parseFloat(value)
  } else if (props.dataType === 'integer') {
    roValue = parseInt(value)
  }
  return roValue
}
const delayedChange = debounce(value => {
  props.onChange  && typeof(props.onChange)=='function' && props.onChange(value)
  // props?.item?.onNoValidateChange({[props.item.code]: value})
}, 200)
const handleChange = (e) => {
  const value = e.target.value || ''
  state.value = value
  if (!props.allowspace) {
    if (value.indexOf(' ') !== -1) {
      state.value = value.replace(/\s+/g, '')
    }
  }
  delayedChange(state.value)
}
const handleTextBlur = (e) => {
  const value = _changeType(e.target.value)
  if (e.target.value === '') {
    props.onBlur && props.onBlur(null,e)
    props.onChange && props.onChange(null)
    // props.onValueChange && props.onValueChange(null)
    // props.setFormState && props.setFormState(props.item.code, null)
  } else {
    props.onBlur && props.onBlur(value,e)
    props.onChange && props.onChange(value)
    // props.onValueChange && props.onValueChange(value)
    // props.setFormState && props.setFormState(props.item.code, value)
  }
}
/* eslint-disable */
const formatNumber = (pre, pro, value) => {
  if (state.ifShow) {
    let renderValue = '';
    if (value.length <= pre + pro) {
      renderValue = [...Array(value.length).keys()].map(item => item = '*').join('')
    } else {
      renderValue = value.substr(0, pre) + [...Array(value.length - pre - pro)].map(item => item = '*').join('') + value.substr(value.length - pro)
    }
    state.secretValue = renderValue;
    state.ifShow = !state.ifShow;
  } else {
    state.secretValue = value;
    state.ifShow = !state.ifShow;
  }
};
const renderValue = (pre, pro, value) => {
  let renderValue = '';
  if (value.length <= pre + pro) {
    renderValue = [...Array(value.length).keys()].map(item => item = '*').join('')
  } else {
    renderValue = value.substr(0, pre) + [...Array(value.length - pre - pro)].map(item => item = '*').join('') + value.substr(value.length - pro)
  }
  return renderValue;
}
const renderText = () => {
  const {readOnly, reading, style, compPrefix, suffix, item, isTable, valuenullholder, customLength, disableColor, placeholder} = toRefs(props);
  const valueHolder = valuenullholder.value ? valuenullholder.value : valueNullHolder;
  const allowClear = item?.elementUIHint?.allowClear || props.allowClear;
  const limitedLength = customLength.value ? customLength.value.toString() : item.value && item.value.limitedLength > 0 ? (item.value.limitedLength).toString() : '';
  const align = props.item && props.item.elementUIHint && props.item.elementUIHint.textAlign;
  const encryption = props.item && props.item.elementUIHint && props.item.elementUIHint.encryption;
  const encryptionPre = props.item && props.item.elementUIHint && props.item.elementUIHint.encryptionPre || 0;
  const encryptionPro = props.item && props.item.elementUIHint && props.item.elementUIHint.encryptionPro || 0;
  let newReadOnly = disableColor.value === true ? false : readOnly.value;
  const classes = classnames({
    [`${_prefix}-readonly-input`]: newReadOnly,
    [`${_prefix}-input-${align ? align.toLowerCase() : 'left'}`]: true,
    [`${_prefix}-input-${layoutSize}`]: true,
    [`${_prefix}-input-allowclear`]: allowClear,
    [`${_prefix}-input-picker`]:suffix.value && typeof suffix.value === 'object'
  });
  if (reading.value||readOnly.value) {
    const retStyle = !isTable.value ? {
      paddingBottom: '10px',
      height: 'auto',
      lineHeight: '22px',
      paddingTop: '10px',
      whiteSpace: 'nowrap',
      wordWrap: 'break-word'
    } : {...style.value};
    if (encryption && state.value) {
      return (
          <div >{state.secretValue || renderValue(parseInt(encryptionPre), parseInt(encryptionPro), state.value)}</div>
      )
    }
    //列表
    if(isTable.value){
      if(state.value){
        if(retStyle.width && typeof(retStyle.width)=='number') retStyle.width=retStyle.width+'px';
        return <div
                  style={retStyle} class={`${_prefix}-under-line-${!isTable.value && readingInfoUnderLine}`}> 
                  <AssistTooltip title={state.value}>
                {`${compPrefix.value || ''}${state.value ? state.value : valueHolder}`}
                <span style={{marginLeft: '10px'}}>{typeof suffix.value === 'string' ? suffix.value : '' || ''}</span>
            </AssistTooltip>
          </div>

      }else{
        return  <div
                style={{color: 'rgba(0,0,0,0.5)', padding: '10px 0', lineHeight: '22px'}}
                class={`${_prefix}-under-line-${readingInfoUnderLine}`}
            >
              {`${compPrefix.value || ''}${valueHolder}${typeof suffix.value === 'string' ? suffix.value : '' || ''}`}
            </div>
      }
    }else{
      //表单
      if(!suffix.value){
        if(state.value){
        return<div
                  style={retStyle} class={`${_prefix}-under-line-${!isTable.value && readingInfoUnderLine} ${_prefix}-info-readOnly-input ${_prefix}-input-medium ant-input-affix-wrapper ant-input-affix-wrapper-disabled ${_prefix}-readonly-input`}>
                
                  <AssistTooltip title={state.value}>{`${compPrefix.value || ''}${state.value}`}
                  </AssistTooltip>
                <span style={{marginLeft: '10px'}}>{typeof suffix.value === 'string' ? suffix.value : '' || ''}</span>
            {suffix.value&&<span class='ant-input-group-addon'>{suffix.value}</span>}
              </div>
      }else{
        return  <div
                style={retStyle} class={`${_prefix}-under-line-${!isTable.value && readingInfoUnderLine} ${_prefix}-info-readOnly-input ${_prefix}-input-medium ant-input-affix-wrapper ant-input-affix-wrapper-disabled ${_prefix}-readonly-input`}>
                {`${compPrefix.value || ''}${valueHolder}${typeof suffix.value === 'string' ? suffix.value : '' || ''}`}
              {suffix.value&&<span class='ant-input-group-addon'>{suffix.value}</span>}
            </div>
      }
      }
      
    }

  }
  return (
      <div style={{width: "100%", height: "100%", display: "flex", alignItems: "center"}}>
        <Input
            {...filterProps(props, ['compPrefix', 'reading', 'isTable', 'customLength', 'allowspace', 'item',
              'setFormState', 'onChange', 'langData', 'onOk', 'defaultButton', 'resizeModal', 'compPrefix',
              'decimalDigits', 'dictCodeTreeLeafOnly', 'onBlur',
              'addressParentCom', 'disableColor'])}
            style={style.value || {}}
            type={props.dataType === 'integer' ? 'number' : props.dataType}
            class={classes}
            value={props.item?.elementUIHint?.cipher ? '********' : state.value}
            addonBefore={compPrefix.value}
            addonAfter={suffix.value}
            onBlur={handleTextBlur}
            prefix=''
            suffix=''
            placeholder={newReadOnly ? (suffix.value && typeof suffix.value === 'object' ? '请选择' :valueHolder)
                : placeholder.value || '请输入'}
            onChange={handleChange}
            maxLength={parseInt(limitedLength || 9999)}
            disabled={props.readOnly}
            autoComplete='off'
            allowClear={allowClear}
            onPressEnter={props.onPressEnter}
        />
      </div>
  );
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
