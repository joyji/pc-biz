<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import * as components from '..'
import {Button, Input, Select} from 'ant-design-vue'
import {getComponentLangData} from '../../utils/lang';
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import en from 'ant-design-vue/es/locale/en_US'

const language = {zhCN, en}
const COMPONENT_NAME = 'RoRangeSearch'
defineOptions({
  name: COMPONENT_NAME
})

const {_prefix} = inject('GLOBAL_CONFIG', {})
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
  open: Boolean,
  rangeSearchTermOnChange: Function
})
const domRef = ref(null)
const state = reactive({
  adSearchTerm: props.adSearchTerm,
  select: [],
  filterTemplate: null,
})
const selectOption = [
  {value: 'StartWith', text: '以...开始'},
  {value: 'NotStartWith', text: '不以...开始'},
  {value: 'Equal', text: '等于'},
  {value: 'NotEqual', text: '不等于'},
  {value: 'GreaterThan', text: '大于'},
  {value: 'GreaterEq', text: '大于等于'},
  {value: 'LessThan', text: '小于'},
  {value: 'LessEq', text: '小于等于'},
  {value: 'Range', text: '在...之间'},
  {value: 'Contain', text: '包含'},
]
onMounted(() => {
  if (Object.prototype.toString.call(props.rangeSearchOption) === '[object Object]') {
    Object.keys(props.rangeSearchOption).forEach(key => {
      props.rangeSearchOption[key].map((item, index) => {
        selectOption.find(option => {
          if (option.value === item) {
            return props.rangeSearchOption[key].splice(index, 1, option);
          }
        })
      });
    })
    state.select = props.rangeSearchOption
  } else {
    props.select = selectOption
  }
})
watch(() => props.adSearchTerm, (newAdSearchTerm) => {
  state.adSearchTerm = newAdSearchTerm
})
onBeforeUnmount(() => {
  if (domRef.value) {
    domRef.value.blur();
  }
})
const rangeChange = (value, item) => {
  let adSearchTerm = state.adSearchTerm;
  if (Object.keys(adSearchTerm).includes(item.code)) {
    adSearchTerm[item.code].comparePattern = value;
    adSearchTerm[item.code].value = value === 'Range' ? adSearchTerm[item.code].value : [];
  } else {
    let temp = {[item.code]: {value: [], comparePattern: value}};
    adSearchTerm = Object.assign(adSearchTerm, temp);
  }
  state.adSearchTerm = adSearchTerm;
}
const _isDatePicker = (editStyle) => {
  return ['DatePicker', 'YearMonthPicker', 'DateRangePicker', 'TimePicker', 'YearPicker'].includes(editStyle);
};
const _getType = (value) => {
  return Object.prototype.toString.call(value).slice(8, -1);
};
const getRequestParams = (value, adSearchTerm, item, type) => {
  if (_getType(value) === 'Array' && !(value.length > 0)) {
    if (Object.keys(adSearchTerm).includes(item.code)) {
      delete adSearchTerm[item.code];
    }
  } else {
    if (Object.keys(adSearchTerm).includes(item.code)) {
      if (adSearchTerm[item.code].comparePattern === 'Range') {
        if (type === 'start') {
          adSearchTerm[item.code].value[0] = value;
        }
        if (type === 'end') {
          adSearchTerm[item.code].value[1] = value;
        }
      } else {
        adSearchTerm[item.code].value = [value];
      }
      state.adSearchTerm = adSearchTerm
    } else {
      let temp = {[item.code]: {value: [value], comparePattern: item.comparePattern}};
      state.adSearchTerm = Object.assign(state.adSearchTerm, temp)
    }
  }
};
const _onOpenChange = (status) => {
  !status && domRef.value.focus();
}
const _adSearchTermOnChange = (value, adSearchTerm, item, type) => {
  if (value === null) return;
  getRequestParams(value, adSearchTerm, item, type);

  props.rangeSearchTermOnChange &&
  props.rangeSearchTermOnChange(state.adSearchTerm)
};
const _renderAdSearchGroup = () => {
  const {dict, colElements, filterTemplate, filterItemTemplate, params, adSearchColumn} = props;
  if (props.filters.length === 0) return null;
  if (filterTemplate) {
    return (
        <div class={`${_prefix}-ad-container-search`}>
          {filterTemplate(props.filters, dict, colElements)}
        </div>
    )
  }
  return (
      <div class={`${_prefix}-ad-container-search`}>
        {props.filters.map(item => {
          const itemCode = item.code;
          if (filterItemTemplate && filterItemTemplate[itemCode]) {
            return (
                <div key={item.code} class={`${_prefix}-ad-container-search-template`}>

                  {filterItemTemplate[itemCode](item, dict[itemCode], state.adSearchTerm[itemCode])}
                </div>
            );
          }
          if (item.enabled) {
            const itemElement = colElements.filter((ob) => ob.code === item.code)[0];
            let Comp = components['Text'];
            let editStyle = 'Text';
            if (JSON.stringify(dict[item.code]) !== undefined) {
              Comp = components['Select'];
              editStyle = 'Select';
            }
            if (itemElement && itemElement.elementUIHint) {
              editStyle = itemElement.elementUIHint.editStyle;
              if (item.comparePattern === 'Range') {
                switch (itemElement.elementUIHint.editStyle) {
                  case 'DatePicker':
                    Comp = components['DatePicker'];
                    editStyle = 'DatePicker';
                    break;
                  case 'Currency':
                  case 'Double':
                  case 'Integer':
                    Comp = components['NumberInput'];
                    break;
                  default:
                    Comp = components['Text'];
                }
              } else {
                Comp = components[itemElement.elementUIHint.editStyle];
              }
            }
            return (
                <div
                    key={item.code}
                    style={{
                      width: adSearchColumn ? `${(100 / adSearchColumn)}%` : 'auto'
                    }}
                    class={`${_prefix}-ad-container-search-item`}
                >
                <span
                    class={`${_prefix}-ad-container-search-label`}
                >
                  {item.name}:
                </span>
                  <Select defaultValue={item.comparePattern} style={{margin: '5px', width: '100px'}}
                          onChange={(e) => rangeChange(e, item)}>
                    {
                      state.select[item.code] ? state.select[item.code].map((item) => {
                        return <Select.Option key={item.value} value={item.value}>{item.text}</Select.Option>
                      }) : selectOption.map((item) => {
                        return <Select.Option key={item.value} value={item.value}>{item.text}</Select.Option>
                      })
                    }
                  </Select>
                  <div key={item.code} class={`${_prefix}-ad-container-search-item-range`}>
                    <div
                        style={{width: '300px', margin: '5px'}}
                    >
                      <Comp
                          {...(_isDatePicker(editStyle) ? {onOpenChange: _onOpenChange} : {})}
                          value={state.adSearchTerm[item.code] && (state.adSearchTerm[item.code].value[0])}
                          searchdatepicker={_isDatePicker(editStyle) + ''}
                          options={dict[item.code]}
                          item={itemElement}
                          params={params}
                          onChange={(value) => _adSearchTermOnChange(value, state.adSearchTerm, item, 'start')}
                      />
                    </div>
                    <Input
                        style={{
                          display: (state.adSearchTerm[item.code] && (state.adSearchTerm[item.code].comparePattern === 'Range' ? 'block' : 'none')) || (item.comparePattern === 'Range' ? 'block' : 'none'),
                          width: '30px', height: '32px', border: 'none', pointerEvents: 'none', backgroundColor: '#fff'
                        }}
                        placeholder="~"
                        disabled
                    />
                    <div
                        style={{
                          width: '300px', margin: '5px',
                          display: (state.adSearchTerm[item.code] && (state.adSearchTerm[item.code].comparePattern === 'Range' ? 'block' : 'none')) || (item.comparePattern === 'Range' ? 'block' : 'none')
                        }}
                    >
                      <Comp
                          {...(_isDatePicker(editStyle) ? {onOpenChange: _onOpenChange} : {})}
                          value={state.adSearchTerm[item.code] && state.adSearchTerm[item.code].value[1]}
                          searchdatepicker={_isDatePicker(editStyle) + ''}
                          options={dict[item.code]}
                          item={itemElement}
                          params={params}
                          onChange={(value) => _adSearchTermOnChange(value, state.adSearchTerm, item, 'end')}
                      />
                    </div>
                  </div>
                </div>
            );
          }
        })}
      </div>
  );
};

const _adSearch = () => {
  props.adSearchRequest && props.adSearchRequest(state.adSearchTerm);
};

const _clearForm = () => {
  state.adSearchTerm = {}
  props.adSearchTermOnChange && props.adSearchTermOnChange({});
};

const _renderFoot = () => {
  if (!props.footVisible) return null;
  return (
      <div class={`${_prefix}-ad-container-btn`}>
        <Button
            type="primary"
            icon="Icon-Form-Input-Search-Nomal"
            onClick={_adSearch}
        >
          {getComponentLangData().search}
        </Button>
        <Button
            style={{display: props.clearBtn ? '' : 'none'}}
            onClick={_clearForm}
        >
          {getComponentLangData().remove}
        </Button>
      </div>
  );
};

const render = () => {
  return (
      <div class={`${_prefix}-ad-rangesearch`} style={{display: !props.open ? 'none' : '', outline: 'none'}}
           ref={domRef}>
        {_renderAdSearchGroup()}
        {_renderFoot()}
      </div>
  );
}
</script>
