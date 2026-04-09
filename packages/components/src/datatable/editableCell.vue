<template>
  <component :is="getComponent"></component>
</template>
<script setup lang="jsx">
import { Tooltip } from 'ant-design-vue'
import { objectFuncs } from "@amix/tools"
import EditComp from './editcomp.vue'
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { getValue } = objectFuncs

let flag = true
const props = defineProps({
  editable: Boolean,
  value: {
    type: [String, Number]
  },
  tipsLangData: Object,
  comp: String,
  onChange: Function,
  options: Array,
  elementUIHint: Object,
  column: Object,
  record: Object,
  help: Array,
  item: Object,
  param: Object,
  disabledContainer: {
    type: [Boolean, String]
  },
  placeholderLangData: Object,
  id: String
})
const attrs = useAttrs()
const wrapperRef = ref(null)
const getComponent = () => {
  const className = props.editable ? {
    class: `${_prefix}-table-editableCell`
  }: {}
  if(typeof props.elementUIHint.tips === 'function' ? props.elementUIHint.tips(props.item, props.value) : getValue(props.tipsLangData, props.elementUIHint.tipsI18nCode || '', props.elementUIHint.tips)){
    return (
        <Tooltip title={typeof props.elementUIHint.tips === 'function' ? props.elementUIHint.tips(props.item, props.value) : getValue(props.tipsLangData, props.elementUIHint.tipsI18nCode || '', props.elementUIHint.tips)}>
            <div onClick={(e) => {
              if (props.editable) {
                !flag && e.stopPropagation()
                // 如果0.5s内连续执行了点击，那么阻止第二次点击事件
                if (flag) {
                  flag = false
                  const id = setTimeout(() => {
                    flag = true
                    clearTimeout(id)
                  }, 500)
                }
              }
            }} {...className} ref={wrapperRef}>
                <EditComp {...props} {...attrs} wrapperNode={wrapperRef.value?.parentNode?.parentNode} />
            </div>
        </Tooltip>

  )
  }
  else{
    //可编辑列表样式恢复（可编辑列表不支持伸缩，不需要去掉外层div）
    if(props.editable){
      return(
          <div {...className} ref={wrapperRef} onClick={e=>{if(props.editable){
            e.stopPropagation()
            }}}>
            <EditComp {...props} {...attrs} wrapperNode={wrapperRef.value?.parentNode?.parentNode} />
          </div>
        )
    }else{
    //复杂table单元格渲染时，去除外层div，解决列伸缩时单元格内容自适应问题
    let style=props.elementUIHint.htmlStyle ?JSON.parse(props.elementUIHint.htmlStyle) :{}    
    return  <EditComp {...props} {...attrs} wrapperNode={wrapperRef.value?.parentNode?.parentNode}  {...className} ref={wrapperRef} onClick={e=>{if(props.editable){
      e.stopPropagation()
      }}} style={style}/>
    }
  }  
}
</script>
<style lang="">

</style>
