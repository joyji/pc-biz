<template>
  <component :is="_renderConditionSearch"/>
</template>
<script setup lang="jsx">
import {Button, Col, Form, Row, Select} from 'ant-design-vue';
import {PlusOutlined} from '@ant-design/icons-vue';
import * as components from '../index';
import {Icon} from '../index';
import SearchItemList from './SearchItemList';
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import en from 'ant-design-vue/es/locale/en_US'
import {listener} from "@amix/tools";
import {getComponentLangData} from '../../utils/lang';

const COMPONENT_NAME = 'RoConditionSearch'
defineOptions({
  name: COMPONENT_NAME,
})

const {addOnResize} = listener
const {layoutSize, _prefix} = inject('GLOBAL_CONFIG', {})
const language = {
  zhCN,
  en,
};
const {proxy} = getCurrentInstance()
const _this = proxy
const domRef = ref(null)
const widthFlag = ref(true)
const flag = ref(true)
const props = defineProps({
  footVisible: {
    type: Boolean,
    default: true
  },
  adSearchTerm: {
    type: Object,
    default: () => {
    }
  },
  adSearchRequest: {
    type: Function,
    default: () => {
      return () => {

      }
    }
  },
  adSearchTermOnChange: {
    type: Function,
    default: () => {
      return () => {

      }
    }
  },
  setFilters: {
    type: Function,
    default: () => {
      return () => {

      }
    }
  },
  mockData: {
    type: Array,
    default: () => []
  },
  clearBtn: {
    type: Boolean,
    default: true
  },
  open: Boolean,
  dict: Object,
  colElements: Array,
  filterTemplate: Function,
  filterItemTemplate: Object,
  params: Object,
  filters: Array
})
const state = reactive({
  adSearchTerms: props.adSearchTerm,
  filterTemplate: null,
  spanW: 0,
  filtersData: []
})
const searchSelects = [//特定字段类型搜索范围
  {
    searchTermType: ["Text"],
    options: [{value: "Equal", text: "等于"}, {value: "NotEqual", text: "不等于"}, {value: "Contain", text: "包含"}]
  },
  {
    searchTermType: ["DatePicker", "Currency", "Double", "Integer"],
    options: [{value: "GreaterThan", text: "大于"}, {value: "LessThan", text: "小于"}, {value: "Equal", text: "等于"}]
  }
]
const defaultSelects = [//默认搜索范围
  {value: "Equal", text: "等于"},
  {value: "NotEqual", text: "不等于"},
  {value: "StartWith", text: "以...开始"},
  {value: "EndWith", text: "以...结束"},
  {value: "GreaterThan", text: "大于"},
  {value: "LessThan", text: "小于"},
  {value: "Contain", text: "包含"},
  {value: 'Range', text: '在..之间'}
];
let removeOnResize
onMounted(() => {
  if (domRef.value) {
    // domRef.value.setAttribute('tabindex', '0');
    domRef.value.onkeydown = (e) => {
      if (e.keyCode === 13) {
        _adSearch();
      }
    }
  }
  _checkWidth();
  removeOnResize = addOnResize(_checkWidth);
})
watch(() => props.adSearchTerm, (newAdSearchTerm, oldAdSearchTerm) => {
  state.adSearchTerm = newAdSearchTerm
  _checkWidth();
})
watch(() => props.filters, (newFilters, oldFilters) => {
  state.filtersData = newFilters
})
onBeforeUnmount(() => {
  removeOnResize()
  if (domRef.value) {
    domRef.valueonkeydown = null;
    domRef.value.blur();
  }
  widthFlag.value = false;
})
const _checkWidth = () => {
  if (widthFlag.value) {
    const timeout = setTimeout(() => {
      if (flag.value) {
        const instanceWidth = domRef.value && domRef.value.offsetWidth;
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
          state.spanW = allSpan;
          nextTick(() => {
            widthFlag.value = true;
          });
        } else {
          widthFlag.value = true;
        }
      }
    }, 150);
    clearTimeout(timeout)
  }
  widthFlag.value = false;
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

const handleSelectObect = (value, adSearchTerms, code) => {
  let _adSearchTerm = {...adSearchTerms}
  if (Object.keys(_adSearchTerm).includes(code)) {

    _adSearchTerm[code].comparePattern = value;
    state.adSearchTerms = _adSearchTerm
  } else {
    let temp = {[code]: {comparePattern: value}}
    state.adSearchTerms = Object.assign(adSearchTerms, temp)
  }
}
const _renderSelectCom = (editStyle, item) => {
  let searchOptions = searchSelects.find(select => { //特定字段类型搜索范围
    return (select.searchTermType.includes(editStyle))
  })?.options;
  if (!searchOptions) searchOptions = defaultSelects; //默认字段类型搜索范围
  return (
      <Select
          getPopupContainer={triggerNode => triggerNode.parentElement}
          key={item.code}
          defaultValue={item.comparePattern}
          value={state.adSearchTerms[item.code]?.comparePattern}
          onChange={value => handleSelectObect(value, state.adSearchTerms, item.code)}
      >
        {
          searchOptions.map(option => {
            return (
                <Select.Option value={option.value} key={option.value}>{option.text}</Select.Option>
            )
          })
        }
      </Select>
  )
}
const _isDatePicker = (editStyle) => {
  return ['DatePicker', 'YearMonthPicker', 'DateRangePicker', 'TimePicker', 'YearPicker'].includes(editStyle);
};
const _onOpenChange = (status) => {
  !status && domRef.value.focus();
}
const _getType = (value) => {
  return Object.prototype.toString.call(value).slice(8, -1);
};
const getRequestParams = (itemValue, adSearchTerms, item) => {
  let _adSearchTerms = {...adSearchTerms};
  const itemType = _getType(itemValue)
  if (itemType === "String") itemValue = itemValue.trim();

  let value = itemValue ? itemType === 'Object' ? itemValue[item.code] : itemValue : itemValue;

  if (Object.keys(_adSearchTerms).includes(item.code)) {
    _adSearchTerms[item.code].value = value;
  } else {
    let temp = {[item.code]: {value: value, comparePattern: item.comparePattern}};
    _adSearchTerms = Object.assign(_adSearchTerms, temp)
  }

  return _adSearchTerms;
};
const _adSearchTermOnChange = (value, adSearchTerms, item) => {
  const rqParams = getRequestParams(value, adSearchTerms, item);

  state.adSearchTerms = rqParams
  props.adSearchTermOnChange &&
  props.adSearchTermOnChange(rqParams);
};
const handleDeleteOneItem = (item) => {
  const newFilters = state.filtersData.filter(f => f.code !== item.code)
  state.filtersData = newFilters
  props.setFilters && props.setFilters(newFilters)
}
const _renderAdSearchGroup = (prefix, filters = []) => {
  if (filters.length === 0) return null;
  if (props.filterTemplate) {
    return (
        <div class={`${prefix}-conditonsearch-container-search`}>
          {props.filterTemplate(filters, props.dict, props.colElements)}
        </div>
    )
  }
  return (
      <Row style={{width: '100%'}} gutter={12}>
        <div class={`${prefix}-conditonsearch-container-search`}>
          {filters.length > 0 && filters.map(item => {
            const itemCode = item.code;
            if (props.filterItemTemplate && props.filterItemTemplate[itemCode]) {
              return (
                  <div key={item.code} class={`${prefix}-conditonsearch-container-search-template`}>
                    {props.filterItemTemplate[itemCode](item, props.dict[itemCode], state.adSearchTerms[itemCode])}
                  </div>
              );
            }
            if (item.enabled) {
              const itemElement = props.colElements.filter((ob) => ob.code === item.code)[0];
              let Comp = components['Text'];
              let editStyle = 'Text';
              if (JSON.stringify(props.dict[item.code]) !== undefined) {
                Comp = components['Select'];
                editStyle = 'Select';
              }
              if (itemElement && itemElement.elementUIHint) {
                editStyle = itemElement.elementUIHint.editStyle;
                if (item.comparePattern === 'Range') {
                  switch (itemElement.elementUIHint.editStyle) {
                    case 'DatePicker':
                      Comp = components['DateRangePicker'];
                      editStyle = 'DateRangePicker';
                      break;
                    case 'Currency':
                    case 'Double':
                    case 'Integer':
                      Comp = components['NumberRangeInput'];
                      editStyle = 'NumberRangeInput';
                      break;
                    default:
                      Comp = components['Text'];
                  }
                } else {
                  Comp = components[itemElement.elementUIHint.editStyle];
                }
              }
              return (
                  <Col
                      key={item.code}
                      span={state.spanW || 6}
                      class={`${prefix}-conditonsearch-container-search-com`}
                  >
                    <Form>
                      <div
                          style={{display: 'flex'}}>
                        <Form.Item
                            style={{minWidth: '204px', marginRight: '8px'}}
                            label={<div style={{position: 'absolute', right: '8px'}}>{item.name}</div>}
                        >
                          {_renderSelectCom(editStyle, item)}
                        </Form.Item>
                        <Form.Item
                            style={{width: '100%'}}
                        >
                          <div style={{display: 'flex'}}>
                            <Comp
                                {...(_isDatePicker(editStyle) ? {onOpenChange: _onOpenChange} : {})}
                                key={item.code}
                                value={state.adSearchTerms[item.code]?.value}
                                style={{height: layoutSize === 'small' ? '24px' : '27px', width: '100%'}}
                                searchdatepicker={_isDatePicker(editStyle) + ''}
                                options={props.dict[item.code]}
                                item={{
                                  ...itemElement
                                }}
                                params={props.params}
                                onChange={(value) => _adSearchTermOnChange(value, state.adSearchTerms, item)}
                            />
                            <span style={{
                              width: '27px',
                              height: '27px',
                              paddingLeft: '16px',
                              paddingTop: '3.5px',
                              paddingBottom: '6.5px',
                              display: state.filtersData.length > 1 ? 'inline-block' : 'none'
                            }}>
                                                        <Icon type={'Icon-Btn-Delete3'}
                                                              style={{color: "rgba(204, 204, 204, 1)"}}
                                                              onClick={() => handleDeleteOneItem(item)}/>
                                                    </span>
                          </div>
                        </Form.Item>
                      </div>
                    </Form>
                  </Col>
              );
            }
          })}

          {_renderFoot()}
        </div>
      </Row>
  );
};
const handleConditionModal = () => {
  _this.$openModal(<SearchItemList mockData={props.mockData} filtersData={state.filtersData}/>, {
    defaultButton: true,
    title: getComponentLangData().selectSearchTerm,
    width: '25%',
    minWidth: '650px',
    onOk: (modal, component, btn) => {
      const newFilters = [];
      const targetKeys = component.state.targetKeys;
      targetKeys.forEach(key => {
        props.mockData.forEach(f => {
          if (f.code === key) {
            newFilters.push(f);
          }
        })
      })
      state.filtersData = newFilters
      props.setFilters && props.setFilters(newFilters)
      modal.close();
    },
    onCancel: (a, b) => {
    },
  });
}
const _adSearch = () => {
  props.adSearchRequest && props.adSearchRequest(state.adSearchTerms);
};

const _clearForm = () => {
  Object.keys(state.adSearchTerms).forEach(item => {
    state.adSearchTerms[item].value = null
  });
  props.adSearchTermOnChange && props.adSearchTermOnChange(state.adSearchTerms);
};
const _renderFoot = () => {
  if (!props.footVisible) return null;
  return (
      <Col span={state.spanW || 6} class={`${_prefix}-conditonsearch-container-search-com`} key={Math.uuid()}>
        <div class={`${_prefix}-conditonsearch-container-btn`}>
          <Button
              type="dashed"
              onClick={handleConditionModal}
              ghost
              style={{width: '100%', height: 27, lineHeight: '15px', paddingTop: '6.5px'}}
              icon={<PlusOutlined/>}
          >
            {getComponentLangData().addQueryCondition}
          </Button>
          <components.Button
              type="primary"
              onClick={_adSearch}
          >
            {getComponentLangData().search}
          </components.Button>
          <components.Button
              style={{display: props.clearBtn ? '' : 'none'}}
              onClick={_clearForm}
          >
            {getComponentLangData().remove}
          </components.Button>

        </div>
      </Col>
  );
};
const _renderConditionSearch = () => {
  return (
      <div
          ref={domRef}
          class={`${_prefix}-conditonsearch-container`}
          style={{display: !props.open ? 'none' : '', outline: 'none'}}
      >
        {_renderAdSearchGroup(_prefix, props.filters)}
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
