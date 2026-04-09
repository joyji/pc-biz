<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import en from 'ant-design-vue/es/locale/en_US'
import {Col, Form, Row} from '../index';
import * as components from '..'
import {getAuditConfig} from '../rest'
import {onMounted, onUnmounted} from 'vue'
import {I18N, listener, utils} from "@amix/tools";
import {getComponentLangData} from '../../utils/lang';

const COMPONENT_NAME = 'RoAdSearch'
defineOptions({
  name: COMPONENT_NAME,
})

const {layoutSize, _prefix} = inject('GLOBAL_CONFIG', {})
const language = {zhCN, en}
const {addOnResize} = listener;
let adSearchThis = {}
const props = defineProps({
  footVisible: {
    type: Boolean,
    default: true
  },
  adSearchTerm: Object,
  filters: Array,
  adSearchRequest: Function,
  adSearchTermOnChange: Function,
  dict: Object,
  colElements: Array,
  filterTemplate: Function,
  filterItemTemplate: Object,
  params: Object,
  adSearchColumn: Number,
  filterChange: {
    type: Array,
    default: () => []
  },
  clearBtn: {
    type: Boolean,
    default: false
  },
  open: Boolean
})
const state = reactive({
  adSearchTerms: props.adSearchTerm,
  filterTemplate: null,
  spanW: 0,
  defaultValue: ''
})
const domRef = ref(null)
adSearchThis.widthFlag = true;
adSearchThis.flag = true;
let removeOnResize
onMounted(() => {
  domRef.value.onkeydown = (e) => {
    if (e.keyCode === 13) {
      _adSearch(e);
    }
  }
  _checkWidth();
  removeOnResize = addOnResize(_checkWidth);
})
onUnmounted(() => {
  removeOnResize()
  domRef.value.onkeydown = null;
  domRef.value.blur();
  adSearchThis.widthFlag = false;
  Object.keys(state).map(i=>{
    state[i] = null;
})
})
const _checkWidth = () => {
  if (adSearchThis.widthFlag) {
    const timeout = setTimeout(() => {
      if (adSearchThis.flag) {
        const instanceWidth = domRef.value.offsetWidth;
        if (instanceWidth) {
          const widths = _getWidthCheck(4);
          let allSpan = 0;
          widths.forEach((w, index) => {
            if (index === 0 && instanceWidth < w) {
              allSpan = 24;
            } else if (index !== 0 && instanceWidth > widths[index - 1] && instanceWidth < w) {
              allSpan = 24 * (1 / index);
            }
          });
          state.spanW = allSpan
          adSearchThis.widthFlag = true
        } else {
          adSearchThis.widthFlag = true
        }
      }
    }, 150);
    clearTimeout(timeout)
  }
  adSearchThis.widthFlag = false;
}
const _getWidthCheck = (colNumber) => {
  const baseWidth = 320;
  const tempColNumber = parseInt(colNumber, 10);
  const tempArray = [];
  for (let i = 0; i < tempColNumber; i++) {
    tempArray.push(baseWidth * (i + 1));
  }
  return tempArray;
};
watch(() => props.adSearchTerm, (newAdSearchTerm, oldAdSearchTerm) => {
  _checkWidth()
  if (oldAdSearchTerm !== newAdSearchTerm) {
    state.adSearchTerms = newAdSearchTerm
  }
})
const _onOpenChange = (status) => {
  !status && domRef.value.focus()
}
const _getType = (value) => {
  return Object.prototype.toString.call(value).slice(8, -1)
}
const _adSearch = (e) => {
  // 点击行为审计
  e.persist();
  const requestQueryString = JSON.stringify(state.adSearchTerm || null);
  const behaviorName = e.target.innerText === undefined ? I18N.lang === 'zhCN' ? '搜索' : 'Search' : e.target.innerText;
  const data = {
    behaviorName,
    pageRoute: window.location.hash?.split('?')[0].substr(2),
    behaviorClass: 'Click',
    behaviorContentClass: 'Button',
    requestQueryString: requestQueryString || null
  };
  getAuditConfig(data);
  props.adSearchRequest && props.adSearchRequest();
}

const _clearForm = () => {
  state.adSearchTerms = {}
  //如果高级搜索使用了filterItemTemplate，调用方法清除内容
  props.filterChange && props.filterChange.forEach(item => {
    if (props.filterItemTemplate && props.filterItemTemplate[item.field]) {
      item.fn && item.fn('');
    }
  })
  props.adSearchTermOnChange && props.adSearchTermOnChange({})
}

const getRequestParams = (value, adSearchTerm, item) => {
  const _adSearchTerms = {...adSearchTerm}
  if (_getType(value) === 'Array' && !(value.length > 0)) {
    if (Object.keys(_adSearchTerms).includes(item.code)) {
      delete _adSearchTerms[item.code]
    }
  } else {
    if (_getType(value) === 'Object') {
      Object.assign(_adSearchTerms, value)
    } else {
      Object.assign(_adSearchTerms, {[item.code]: value})
    }
  }
  return _adSearchTerms
}

const _adSearchTermOnChange = (value, adSearchTerm, item) => {
  const rqParams = getRequestParams(value, adSearchTerm, item)
  state.adSearchTerms = rqParams
  let obj = utils.cloneDeep(rqParams);
  if (typeof (obj) === 'object' && Object.keys(obj).length > 0) {
    Object.keys(obj).forEach(el => {
      if (typeof (obj[el]) === 'string') {
        obj[el] = rqParams[el].replace(/\s+/g, '')
      }
    })
  }
  props.adSearchTermOnChange &&
  props.adSearchTermOnChange(obj)
}

const _isDatePicker = (editStyle) => {
  return ['DatePicker', 'YearMonthPicker', 'DateRangePicker', 'TimePicker', 'YearPicker'].includes(editStyle)
}
const _renderAdSearchGroup = (prefix, filters = []) => {
  if (filters.length === 0) return null
  if (props.filterTemplate) {
    return (
        <div class={`${prefix}-ad-container-search`}>
          {props.filterTemplate(filters, props.dict, props.colElements)}
        </div>
    )
  }
  let buttonSpan = (24 / (state.spanW || 6) - (filters.length) % (24 / (state.spanW || 6)));
  return (
      <Row style={{width: '100%'}} gutter={12}>
        <div class={`${prefix}-ad-container-search`}>
          {filters.map(item => {
            const itemCode = item.code
            if (props.filterItemTemplate && props.filterItemTemplate[itemCode]) {
              return (
                  <div key={item.code} class={`${prefix}-ad-container-search-template`}>
                    {props.filterItemTemplate[itemCode](item, props.dict[itemCode], state.adSearchTerms[itemCode])}
                  </div>
              )
            }
            if (item.enabled) {
              const itemElement = props.colElements.filter((ob) => ob.code === item.code)[0]
              let Comp = components.Text
              let editStyle = 'Text'
              if (JSON.stringify(props.dict[item.code]) !== undefined) {
                Comp = components.Select
                editStyle = 'Select'
              }
              if (itemElement && itemElement.elementUIHint) {
                editStyle = itemElement.elementUIHint.editStyle
                if (item.comparePattern === 'Range') {
                  switch (itemElement.elementUIHint.editStyle) {
                    case 'DatePicker':
                      Comp = components.DateRangePicker
                      editStyle = 'DateRangePicker'
                      break
                    case 'Currency':
                    case 'Double':
                    case 'Integer':
                      Comp = components.NumberRangeInput
                      break
                    default:
                      Comp = components.Text
                  }
                } else {
                  Comp = components[itemElement.elementUIHint.editStyle]
                }
              }
              return (
                  <Col key={item.code}
                       span={state.spanW || 6}
                       class={`${_prefix}-ad-container-search-com`}>
                    <Form style={{marginBottom: 0}}>
                      <Form.Item
                          labelCol={{flex: '128px'}}
                          label={<div style={{position: 'absolute', right: 0, marginRight: '12px'}}>{item.name}</div>}>
                        <Comp
                            {...(_isDatePicker(editStyle) ? {onOpenChange: _onOpenChange} : {})}
                            key={item.code}
                            value={state.adSearchTerms[item.code]}
                            style={{height: layoutSize === 'small' ? '24px' : '27px', width: '100%'}}
                            searchdatepicker={_isDatePicker(editStyle) + ''}
                            options={props.dict[item.code]}
                            // item={itemElement}
                            item={{
                              ...itemElement
                            }}
                            params={props.params}
                            onChange={(value) => _adSearchTermOnChange(value, state.adSearchTerms, item)}
                        />
                      </Form.Item>
                    </Form>
                  </Col>

              )
            }
          })}
          {[...Array(buttonSpan).keys()].map((item, index) => {
            if (buttonSpan - 1 === index) {
              return <Col
                  key={99}
                  span={state.spanW || 6}
                  class={`${_prefix}-ad-container-search-com`}
              > {_renderFoot()}</Col>
            }
            return <Col
                key={99 + 'cur' + index}
                span={state.spanW || 6}
                class={`${_prefix}-ad-container-search-com`}
            >
              <div></div>
            </Col>
          })}
        </div>
      </Row>
  )
}

const _renderFoot = () => {
  if (!props.footVisible) return null
  return (
      <div class={`${_prefix}-ad-container-btn`} style={{height: '39px', position: 'relative', bottom: '3px'}}>
        <components.Button
            style={{display: props.clearBtn ? '' : 'none'}}
            onClick={_clearForm}
        >
          {getComponentLangData().remove}
        </components.Button>
        <components.Button
            type="primary"
            icon="Icon-Form-Input-Search-Nomal"
            onClick={_adSearch}
        >
          {getComponentLangData().search}
        </components.Button>
      </div>
  )
}

const render = () => {
  return (
      <div class={`${_prefix}-ad-container`} style={{display: !props.open ? 'none' : '', outline: 'none'}} ref={domRef}>
        {_renderAdSearchGroup(_prefix, props.filters)}
        {_renderFoot()}
      </div>
  )
}

</script>
<style lang="less">
@import url('./style/index.less');
</style>
