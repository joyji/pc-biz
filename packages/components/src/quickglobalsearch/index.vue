<template>
    <component :is="renderQuickGlobalSearch"/>
</template>

<script setup lang="jsx">
import { Input } from 'ant-design-vue'
import { Icon } from '..'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoQuickGlobalSearch'
defineOptions({
  name: COMPONENT_NAME,
})

const { pageStyle, _prefix } = inject('GLOBAL_CONFIG', {})

const { proxy } = getCurrentInstance()
const props = defineProps({
  hideAdBtn: Boolean,
  filters: Array,
  size: String,
  handleCustom: Object,
  quickSearch: Function,
  adBtnOnChange: Function
})
const _this = proxy
let quickglobalSearchThis = {}
quickglobalSearchThis.flag = false
const state = reactive({
  adBtnState: props.adBtnState,
  value: props.defaultValue || ''
})

onMounted(() => {
  if (quickglobalSearchThis.dom) {
    // quickglobalSearchThis.dom.setAttribute('tabindex', '0');
    quickglobalSearchThis.dom.onkeydown = (e) => {
      if (e.keyCode === 13 && quickglobalSearchThis.flag) {
        _quickSearch()
      }
    }
  }
})

watch(
  () => props.adBtnState,
  (newadBtnState, oldadBtnState) => {
    if (newadBtnState !== oldadBtnState) {
      state.adBtnState = newadBtnState
    }
  }
)

const _onValueChange = (e) => {
  if(typeof( e.target.value)=="string"){
    state.value = e.target.value.trim()
  }else{
    state.value = e.target.value;
  }
}
const _quickSearch = () => {
  if(typeof(state.value)=="string"){
    props.quickSearch && props.quickSearch(state.value.trim())
  }
  else{
    props.quickSearch && props.quickSearch(state.value)
  }
  
}
const _onFocus = () => {
  quickglobalSearchThis.flag = true
}
const _onBlur = () => {
  quickglobalSearchThis.flag = false
}
const _renderQuickSearch = (filters, size, prefix) => {
  const quickTerm = filters && filters.filter(ob => ob.quick)
  if (!quickTerm || quickTerm.length === 0) return
  const placeholder = quickTerm.map(item => item.name)
  if (!placeholder || placeholder.length === 0) return
  return (
      <Input
        placeholder={`${placeholder.join('/')}`}
        // enterButton
        size={size}
        suffix={<Icon onClick={_quickSearch} type='search' class={`${prefix}-quick-container-box-icon`}/>}
        onBlur={_onBlur}
        onFocus={_onFocus}
        onChange={_onValueChange}
        value={typeof(state.value)=='string'? state.value.trim():state.value}
      />
  )
}
const _switchAdBtnState = () => {
  state.adBtnState = !state.adBtnState
  props.adBtnOnChange && props.adBtnOnChange(state.adBtnState)
}
const _renderAdSearchBtn = (filters, prefix) => {
  if (filters && filters.length > 0) {
    return (
        <div
          style={ props.hideAdBtn && { display: 'none' }}
          class={`${prefix}-quick-container-adText ${prefix}-quick-container-adText${pageStyle}`}
          onClick={_switchAdBtnState}
        >
          <span>{getComponentLangData().advancedSearch}</span>
          <Icon type={state.adBtnState ? 'Icon-Tree-Unfold2' : 'Icon-Tree-Unfold'}/>
        </div>
    )
  }
  return null
}
const renderQuickGlobalSearch = () => {
  return (
      <div
          ref={inst => quickglobalSearchThis.dom = inst}
          class={`${_prefix}quickGlobal`}
          style={{ height: props.filters && props.filters.length > 0 ? '32px' : 0 }}
      >
        <div
            class={`${_prefix}-quick-container`}
            style={{ height: props.filters && props.filters.length > 0 ? '31px' : 0 }}
        >
          {props.handleCustom === null ? null : props.handleCustom}
          <div class={`${_prefix}-quick-container-box ${_prefix}-quick-container-box${pageStyle}`}>
            {_renderQuickSearch(props.filters, props.size, _prefix)}
          </div>
          {/* this._renderAdSearchBtn(filters, prefix) */}
        </div>
      </div>
  )
}

</script>

<style lang="less">
  @import url('./style/index.less');
</style>
