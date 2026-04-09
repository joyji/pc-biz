<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import { getCurrentInstance } from 'vue'
import { Input, Select, Divider } from 'ant-design-vue'
import { Icon, AutoSearch } from '..'
import { getAuditConfig } from '../rest'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoQuickSearch'
defineOptions({
  name: COMPONENT_NAME,
})

const { Option } = Select

const deBounce = (func, wait) => {
  let timeOut = null
  return function (...args) {
    clearTimeout(timeOut)
    timeOut = setTimeout(() => {
      func(...args)
    }, wait)
  }
}

const { pageStyle, _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
let quicksearchThis = {}
quicksearchThis.flag = false
quicksearchThis.value = ''
quicksearchThis.dom = getCurrentInstance()
const props = defineProps({
  adBtnState: Boolean,
  selectValue: Boolean,
  overlayItemNum: Number,
  hideAdBtn: {
    type: Boolean
  },
  filters: Array,
  size: String,
  handleCustom: Object,
  overlayList: Array,
  quickSearch: Function,
  autoSearchVisible: Boolean,
  adBtnOnChange: Function,
  changeShouldRefresh: Function,
  setQuickSearchSelect: Function,
  isConditionSearch: {
    type: Boolean,
    default: false
  },
  autoSearch: Function,
  hideQuickSearch:{
    type:Boolean,
  },
  loading:Boolean
})

const state = reactive({
  adBtnState: props.adBtnState,
  selectValue: props.selectValue,
  value: ''
})
const targetRef = ref(null)

const hideQcRef = ref(props.hideQuickSearch)

watch(() => props.hideQuickSearch, (quickSearch) => {
  hideQcRef.value = quickSearch;
  if (quickSearch) {
    props.adBtnOnChange && props.adBtnOnChange(true)
  }
})

watch(() => props.adBtnState, (nextAdBtnState) => {
  if (nextAdBtnState !== state.adBtnState) {
    state.adBtnState = nextAdBtnState
  }
})

watch(() => props.shouldRefresh, (shouldRefresh) => {
  if (shouldRefresh) {
    props.quickSearch('')
    props.autoSearch('', props.overlayItemNum)
    state.value = ''
    props.changeShouldRefresh()
  }
})

watch(() => props.selectValue, (nextSelectValue) => {
  state.selectValue = nextSelectValue
})

onMounted(() => {
  quicksearchThis.dom.onkeydown = (e) => {
    if (e.keyCode === 13 && this.flag) {
      _quickSearch()
    }
  }
  if (props.hideQuickSearch) {
    props.adBtnOnChange && props.adBtnOnChange(true)
  }
})
const _onChangeValue = (value) => {
  if(value && typeof(value)=="string"){
    state.value = value.trim()
  }else{
    state.value=value;
  }
}

const _onValueChange = (e) => {
  let value=e.target.value
  if(value && typeof(value)=='string'){
    value=value.trim();
  }
  quicksearchThis.value = value;
  _onChangeValue(value);
  _autoSearch()
}
const _quickSearch = () => {
  let value=quicksearchThis.value;
  if(typeof(value)=="string"){
    value=value.trim();
  }
  // 点击行为审计
  const data = {
    behaviorName: 'Search',
    pageRoute: window.location.hash?.split('?')[0].substr(2),
    behaviorClass: 'Click',
    behaviorContentClass: 'Icon',
    requestQueryString: value || null
  }
  getAuditConfig(data)
  props.quickSearch && props.quickSearch(value)
}
const _autoSearch = deBounce(() => {
  let value=quicksearchThis.value;
  if(typeof(value)=="string"){
    value=value.trim();
  }

  props.autoSearch && props.autoSearch(value, props.overlayItemNum)
}, 50)
const _onFocus = () => {
  quicksearchThis.flag = true
}
const _onBlur = () => {
  quicksearchThis.flag = false
}
const clearSearchValue = () =>{
  quicksearchThis.value = ''
  _onChangeValue('')
  _autoSearch()
}
const _renderQuickSearch = (filters, size, prefix) => {
  const quickTerm = filters && filters.filter(ob => ob.quick)
  if (!quickTerm || quickTerm.length === 0) return
  const placeholder = quickTerm.map(item => item.name)
  if (!placeholder || placeholder.length === 0) return
  return (
    <Tooltip title={`${placeholder.join('/')}`}>
      <Input
          placeholder={`${placeholder.join('/')}`}
          // enterButton
          size={size}
          suffix={
              <Icon
                  onClick={_quickSearch}
                  type="Icon-Form-Input-Search-Nomal"
                  style={{ marginRight: props.hideAdBtn ? '5px' : '' }}
                  class={`${prefix}-quick-container-box-icon`}
              />
            
          }
          value={typeof(state.value)=='string'? state.value.trim():state.value}
          onBlur={_onBlur}
          onFocus={_onFocus}
          onChange={_onValueChange}
          onPressEnter={_quickSearch}
          readOnly={props.loading}
      />
    </Tooltip>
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
            style={props.hideAdBtn || hideQcRef.value ? { display: 'none' } : { display: '' }}
            class={`${prefix}-quick-container-adText ${prefix}-quick-container-adText${pageStyle}`}
            onClick={_switchAdBtnState}
        >
          <span>{getComponentLangData().advancedSearch}</span>
          &nbsp;<Icon type={state.adBtnState ? 'gy-pull-up' : 'gy-drop-down'} />
        </div>
    )
  }
  return null
}

const _renderAutoSearch = () => {
  const operationElement = _renderQuickSearch(props.filters, props.size, _prefix)
  return operationElement &&
      <AutoSearch
          operationElement={operationElement}
          overlayList={props.overlayList}
          onClickItem={(value)=>{
            state.value = value;
            quicksearchThis.value = value;
            props.quickSearch(value)
            props.autoSearch(value, props.overlayItemNum)
            }}
          visible={props.autoSearchVisible}
          overlayItemNum={props.overlayItemNum}
      />
}

const _renderConditionChoose = () => {
  return (
      <div class='conditonChoose'>
        <span class='conditonChoose-span'>筛选符合以下</span>
        <Select
            getPopupContainer={triggerNode => triggerNode.parentElement}
            value={state.selectValue}
            onChange={value => props.setQuickSearchSelect(value)}
            style={{ width: '100px' }}
            defaultValue="ONE"
        >
          <Option value={'ONE'} key={'ONE'}>任一</Option>
          <Option value={'ALL'} key={'ALL'}>全部</Option>
        </Select>
        <span class='conditonChoose-span'>条件数据</span>
      </div>
  )
}

const render = () => {
  const class1 = state.adBtnState ? `` : ''
  const class2 = props.hideAdBtn ? `${_prefix}-hideAdBtn-${props.hideAdBtn}` : ''
  return (
      <div
          ref={targetRef}
          class={`${_prefix}-quick ${class1} ${class2}`}
          style={{ height: props.filters && props.filters.length > 0 ? (state.adBtnState ? '32px' : '32px') : 0 ,display: hideQcRef.value ?'none':''}}
      >
        {/* <div class={`${prefix}-quick-container`} style={{height: filters && filters.length > 0 ? 30 : 0}}> */}
        {props.handleCustom === null ? null : props.handleCustom}
        <div class={`${_prefix}-quick-container-box`}>
          {props.isConditionSearch ? _renderConditionChoose() : _renderAutoSearch()}
        </div>
        {_renderAdSearchBtn(props.filters, _prefix)}
        {/* </div> */}
      </div>
  )
}
defineExpose({
  getInstance: () => targetRef.value,
  clearSearchValue
})
</script>
<style lang="less">
@import url('./style/index.less');
</style>
