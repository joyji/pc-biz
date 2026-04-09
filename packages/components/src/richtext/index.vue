<template>
  <component :is="_renderRichText" />
</template>

<script setup lang="jsx">
import DOMPurify from 'dompurify';
import { onUnmounted } from 'vue';

const COMPONENT_NAME = 'RoRichText'
defineOptions({
  name: COMPONENT_NAME
})

const props = defineProps({
  //是否是只读文本
  reading: {
    type: Boolean,
    default: false
  },
  //是否只读
  readOnly: {
    type: Boolean,
    default: false
  },
  //组件的值
  value: {
    type:String
  },
  onChange:{
    type:Function
  },
  isModal:{ 
    type:Boolean,
    default:false
  }
})

const { proxy } = getCurrentInstance()
const id = Math.uuid()
const innerValue = toRef(props.value)
const editor = ref(null)
const height = ref('300px')
onMounted(() => {
  if(props.isModal){
      window.UEDITOR_CONFIG.zIndex=1100;
    }
  // 创建富文本编辑器
  if (!props.reading) {
    createEditor(props)
  }
})

watch(
  () => [props.value, props.reading, props.readOnly, props.placeholder],
  ([newValue, newReading, newReadOnly, newPlaceholder], [oldValue, oldReading, oldReadOnly, oldPlaceholder]) => {
    if (newValue !== oldValue) {
      editor.value && editor.value.setContent(newValue || '')
    }
    if (newReading !== oldReading) {
      if (!newReading) {
        createEditor(newReading)
      }
    }
    if (newReadOnly !== oldReadOnly) {
      if (newReadOnly) {
        editor.value && editor.value.setDisabled()
      } else {
        editor.value && editor.value.setEnabled()
      }
    }
    if (newPlaceholder !== oldPlaceholder) {
      editor.value && editor.value.setPlaceholder(newPlaceholder || '')
    }
  }
)

onUnmounted(() => {
  if(props.isModal){
    window.UEDITOR_CONFIG.zIndex=900;
  }
  if(document.getElementById(`${id}`)){
    editor.value && editor.value.destroy()
  }
})
const createEditor = ({ value, readOnly, onChange }) => {
  // 创建富文本编辑器
  editor.value = UE.getEditor(id);  // eslint-disable-line
  editor.value.addListener('ready', () => {
    editor.value.setContent(value || '', false, false, true)
    height.value = 'auto'
    if (readOnly) {
      editor.value.setDisabled()
    }
  })
  editor.value.addListener('contentChange', () => {
    innerValue.value = editor.value.getContent()
    onChange && onChange(innerValue.value)
  })
}
const _renderRichText = () => {
  if (props.reading) {
    const sanitizedHtml = DOMPurify.sanitize(props.value);
    return (<div v-html={sanitizedHtml}>{ }</div>); // eslint-disable-line
  }
  return (<div id={id} style={{ width: '100%', height: height.value, ...props.style }}>{ }</div>)
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
