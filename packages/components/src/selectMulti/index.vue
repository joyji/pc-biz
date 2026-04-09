<template>
    <component :is="_renderSelectMulti"></component>
</template>

<script setup lang="jsx">
import {ref, onMounted, reactive, watch} from 'vue';
import {Select} from 'ant-design-vue';
import Icon from '../icon';
import {objectFuncs} from "@amix/tools";
import DownOutlined from '@ant-design/icons-vue/DownOutlined';

const COMPONENT_NAME = 'RoSelectMulti'
defineOptions({
  name: COMPONENT_NAME
})

const Option = Select.Option;
const { filterProps } = objectFuncs;
const { layoutSize, valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  optionField: {
    type: String,
    default: 'code'
  },
  optionName: {
    type: String,
    default: 'name'
  },
  reading: Boolean,
  readOnly:Boolean,
  isTable: Boolean,
  valuenullholder: String,
  value: [Array, String],
  model: String,
  options: Array,
  optionDisabled: Boolean,
  onChange: Function,
  style: Object,
  setFormState: Function,
  item: {
    type: Object,
    default: () => {}
  },
  className: String
})

const state = reactive({
  value: [],
  iconType: false
})

onMounted(() => {
  if (props.value) {
    state.value = _changeString2Array(props.value);
  }
})
watch(
    () => props.value,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        state.value =_changeString2Array(newValue);
    }}
)

const _changeString2Array = (str) => {
  if (Array.isArray(str)) {
    return str;
  }
  if (str === '') {
    return [];
  }
  return str && str.split && str.split(',');
};

const handleChange = (value) => {
  console.log(value);
  state.value = value;
  props.onChange?.(_changeArray2String(value),value)
  // props.setFormState?.(props.item.code, _changeArray2String(value))
};

const _changeArray2String = (ary) => {
  if (typeof ary === 'string') {
    return ary;
  }
  if (ary.length === 0) {
    return '';
  }
  return ary && ary.join && ary.join(',');
};

const _constructReadingValue = (value) => {
  const { options, optionField, optionName } = props;
  const displayValueArr = [];
  value && value.forEach((item) => {
    options.forEach((option) => {
      if (option[optionField] === item) {
        displayValueArr.push(option[optionName]);
      }
    });
  });
  return displayValueArr;
};

const onSearch = (val) => {
  console.log('search:', val);
};

const onDropdownVisibleChange = () => {
  state.iconType = !state.iconType;
};

const _assembleOptions = () => {
  const { model, options, optionField, optionName, optionDisabled } = props;
  let newOptions;
  switch (model) {
    case 'model':
      newOptions = options.map((item) => item.itemName);
      break;
    case 'jsonModel':
      newOptions = options.map((item) => item.v);
      break;
    case 'additionModel':
    default:
      newOptions = options;
  }
  const optionArr = [];
  const selectedValue = state.value;
  if (options && options[0] instanceof Object) {
    const unValidItemStatusList = ['0', '2'];
    newOptions && newOptions.forEach((item) => {
      // 选择框选项有效 或 已选择的值已经包含无效值 才渲染下拉选项
      if (!unValidItemStatusList.includes(item.status) || selectedValue.includes(item[optionField])) {
        let className = '';
        // 无效选项添加 删除线样式
        if (unValidItemStatusList.includes(item.status)) {
          className = 'invalid-option';
        }
        optionArr.push(
          <Option
            key={item[optionField]}
            disabled={(optionDisabled && optionDisabled.includes(item[optionField]))}
            value={item[optionField]}
            label={item[optionName]}
          >
            {className ?
              <span class={className}>{item[optionName]}</span> :
              item[optionName]
            }
          </Option>);
      }
    });
  } else {
    newOptions && newOptions.forEach((item) => {
      optionArr.push(
        <Option
          key={item}
          value={item}
          label={item[optionName]}
          disabled={optionDisabled && optionDisabled.includes(item)}
        >
          {item}
        </Option>);
    });
  }
  return optionArr;
};
const _renderSelectMulti = () => {
  const reading = props.reading;
  const isTable = props.isTable;
  const valuenullholder = props.valuenullholder;
  const valueHolder = valuenullholder || valueNullHolder;

  if (reading) {
    return (
      !isTable && !state.value ?
        <div class={`${_prefix}-under-line-${readingInfoUnderLine}`} style={{ color: 'rgba(150,150,150,0.25)' }}>{valueHolder}</div>
        :
        <AssistTooltip title={_changeArray2String(_constructReadingValue(state.value))}>
        <div class={`${_prefix}-under-line-${!isTable && readingInfoUnderLine}`}>{_changeArray2String(_constructReadingValue(state.value))||valueHolder}</div>
        </AssistTooltip>
    );
  }

  const children = _assembleOptions();
  const comProps = filterProps(props, [
    'reading', 'optionField', 'optionName', 'compPrefix', 'dictCodeTreeLeafOnly', 'decimalDigits', 'isTable', 'allowspace', 'options', 'addressParentCom','onChange'
  ]);

  const dateStyle = {
    width: '100%',
    ...props.style,
  };
  return (
    <Select
      showArrow
      {...comProps}
      class={`${_prefix}-selectMulti-${layoutSize} ${props?.className}`}
      onSearch={onSearch}
      mode="multiple"
      style={dateStyle || null}
      value={state.value||[]}
      placeholder='请选择'
      disabled={props.readOnly}
      onChange={handleChange}
      size='small'
      optionFilterProp='label'
      onDropdownVisibleChange={onDropdownVisibleChange}
      suffixIcon={state.iconType ? <Icon style={{ fontSize: '20px' }} type={'Icon-Form-Input-Search-Nomal'} /> : <DownOutlined />}
    >
      {children}
    </Select>
  )
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
