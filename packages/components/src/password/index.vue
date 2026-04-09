<template>
    <component :is="_renderPassWord"/>
</template>

<script setup lang="jsx">
import { Input } from 'ant-design-vue'
import { objectFuncs } from "@amix/tools"
import classnames from 'classnames'

const COMPONENT_NAME = 'RoPassword'
defineOptions({
  name: COMPONENT_NAME,
})

const { layoutSize, valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const { filterProps } = objectFuncs

const props = defineProps({
  //是否只读
  readOnly: {
    type:Boolean
  },
  //是否是只读文本
  reading: {
    type:Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type:String
  },
  //组件的模板数据
  item: {
    type:Object
  },
   //如果值为true，表示该控件用在列表上
  isTable: {
    type:Boolean
  },
  //前缀
  compPrefix: {
    type:String
  },
  //后缀
  suffix: {
    type: [String, Object]
  },
  //组件的值
  value: {
    type: [String, Number]
  },
  //是否使用统一禁用样式
  disableColor: {
    type:Boolean
  },
  //自定义样式
  className: {
    type:String
  }
})
const state = reactive({
  value: props.value || '',
  disableColor: props.disableColor
})
const attrs = useAttrs()
const  transformValueToPwd = (value) => {
    let pwd = '';
    for (let i = 0; i < value.length; i++) {
      pwd+= '*'
    }
    return pwd
  }
const _renderPassWord = () => {
    const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
    const align = props.item && props.item.elementUIHint && props.item.elementUIHint.textAlign;
    let newReadOnly = state.disableColor ? false : props.readOnly;
    const classes = classnames({
      [`${_prefix}-readonly-input`]:newReadOnly,
      [`${_prefix}-input-${align ? align.toLowerCase() : 'left'}`]:true,
      [`${_prefix}-input-${layoutSize} ${props?.className}`]:true
    });
    if (props.reading) {
      const retStyle = !props.isTable ? {paddingBottom: '10px',height: 'auto',lineHeight: '22px',paddingTop: '10px',whiteSpace: 'pre-wrap',wordWrap: 'break-word'} : {};
      return (
          !props.isTable && !state.value ?
              <div
                  style={{color:'rgba(150,150,150,0.25)'}}
                  class={`${_prefix}-under-line-${readingInfoUnderLine}`}
              >
                  {`${props.compPrefix || ''}${valueHolder}${typeof props.suffix === 'string' ? props.suffix : '' || ''}`}
              </div>
              :
              <div
                  style={retStyle} class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>
                  {`${props.compPrefix || ''}${state.value ? transformValueToPwd(state.value) : ''}`}
                  <span style={{color:'rgba(0,0,0,0.7)',marginLeft:'10px' }}>{typeof props.suffix === 'string' ? props.suffix : '' || ''}</span>
              </div>
      );
    }
  return (
      <Input
        {...filterProps({ ...props, ...attrs }, ['compPrefix', 'decimalDigits', 'dictCodeTreeLeafOnly', 'reading'])}
        class={classes}
        type="password"
      />
  )
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
