<template>
    <component :is='_renderEasyRichText'/>
</template>

<script setup lang="jsx">
import { QuillEditor } from '@vueup/vue-quill'

const COMPONENT_NAME = 'RoEasyRichText'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  menus:{
    type:Array
  } ,
  //内容
  value:{
    type:String
  } ,
  //编辑器是否可用
  disabled: {
    type: Boolean,
    default: false
  },
  //内容是否只读
  readOnly: {
    type: Boolean,
    default: false
  },
  //改变内容触发事件
  onChange: {
    type:Function
  },
  //获取焦点触发事件
  onFocus:{
    type:Function
  } ,
  //失焦触发事件
  onBlur: {
    type:Function
  },

})
const state = reactive({
  content: props.value || '',
  pasteFilterStyle: props.pasteFilterStyle || false
})

watch(
() => props.value,(newValue, oldValue) => {
  if (newValue !== oldValue) {
    state.content = newValue
  }
})

const handleOnChange = (value) => {
  console.log('handleOnChange')
  props.onChange && props.onChange(value)
}

const handleOnFocus = () => {
  console.log('handleOnFocus')
  props.onFocus && props.onFocus(props.value)
}

const handleOnBlur = (value) => {
  console.log('handleOnBlur')
  props.onBlur && props.onBlur(value)
}


const _renderEasyRichText = () => {

  return (
    <QuillEditor
      vModel:content={state.content}
      readOnly={props.readOnly}
      contentType="html"
      theme="snow"
      toolbar={props.readOnly?[]:'full'}
      onFocus={handleOnFocus}
      onBlur={handleOnBlur}
      onEditorChange={handleOnChange}
    />
  )
}
</script>

<style lang="less">
@import "./style/index.less";
</style>
