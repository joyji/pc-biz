<template>
  <component :is="_renderTextArea" />
</template>
<script setup lang="jsx">
import { Input } from 'ant-design-vue'
import { objectFuncs } from "@amix/tools"
import { onMounted, toRaw, onUnmounted } from 'vue';

const COMPONENT_NAME = 'RoTextArea'
defineOptions({
  name: COMPONENT_NAME
})

const { valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const { filterProps } = objectFuncs
const { TextArea } = Input
const _this = getCurrentInstance().proxy
const props = defineProps({
  signcomment: {
    type: Boolean,
    default: false
  },
  value: {
    type:String
  },
  readOnly: Boolean,
  reading: Boolean,
  style: Object,
  isTable: Boolean,
  item: Object,
  customLength: Number,
  valuenullholder: String,
  onChange: Function,
  setFormState: Function,
  showCount: {
    type: Boolean,
    default: true
  },
  rows: {
    type: Number,
    default: 4
  },
  placeholder: {
    type: String,
    default: '请输入'
  },
  showAll:Boolean
})
const attrs = useAttrs()
const state = reactive({
  value: props.value,
  rows:props.rows
})
const insThis = {}
watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      state.value = newValue
      props.signcomment && props.onChange && props.onChange(newValue)
    }
  }
)
onMounted(()=>{
  if(props.showAll){
    try{
      insThis.observer= new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
                if(entry.isIntersecting){
                  let lineHeight = window.getComputedStyle(_this.$el.children[0]).lineHeight.split('px')[0]
                let rows = Math.round(_this.$el.children[0].scrollHeight/lineHeight)
                state.rows = Math.max(rows,props.rows)
                }
            })
      })
      insThis.observer.observe(_this.$el.children[0])
    }catch(e){
    }
  }
})
onUnmounted(()=>{
  if(props.showAll&&insThis.observer){
        insThis.observer.disconnect()
    }
})
const onChange = (e) => {
  const value = e.target.value || ''
  state.value = value
  props.onChange && props.onChange(value)
}
const onBlur = (e) => {
  const value = e.target.value
  if (value.trimLeft().length === 0) {
    state.value = null
    props.onChange && props.onChange(state.value)
    // props.setFormState && props.setFormState(props.item.code, state.value)
  } else {
    props.onChange && props.onChange(state.value)
    // props.setFormState && props.setFormState(props.item.code, state.value)
  }
}
/* eslint-disable */
const _renderTextArea=()=> {
      const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
      const limitedLength = props.customLength ? props.customLength.toString() : props.item && props.item.limitedLength > 0 ? (props.item.limitedLength).toString() : '';
      if (props.reading) {
            if (!props.isTable && props.signcomment) {
                return <div style={{height:'152px', padding: '10px 0 10px 10px',cursor: 'not-allowed'}}>{state.value}</div>
            } else {
                return (
                    !props.isTable && !state.value ?
                        <div
                            style={{color: 'rgba(150,150,150,0.4)'}}
                            class={`${_prefix}-under-line-${readingInfoUnderLine}`}
                        >
                            {valueHolder}
                        </div>
                        :
                        <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}
                             style={{
                                 ...props.style,
                                 paddingBottom: '10px',
                                 height: 'auto',
                                 lineHeight: '22px',
                                 paddingTop: '10px',
                                 whiteSpace: 'pre-wrap',
                                 wordWrap: 'break-word'
                             }}>{props.value}</div>
                );
            }
        }
        return (
          <TextArea
            {...filterProps(props, ['signcomment','reading', 'customLength','item','prefix','onChange'])}
            {...attrs}
            style={{fontSize:'unset', ...(props.style || {}), maxWidth: 'initial'}}
            class={props.readOnly ? `${_prefix}-readonly-input` : `${_prefix}-textarea`}
            value={state.value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={props.readOnly}
            placeholder={props.readOnly ? valueHolder : props.placeholder }
            rows={state.rows}
            showCount={props.showCount}
            maxlength={parseInt(limitedLength || 9999)}
          />
        );
    }
defineExpose({
  getValue:()=>toRaw(state.value)
})
</script>
<style lang="less">
   @import url('./style/index.less');
</style>
