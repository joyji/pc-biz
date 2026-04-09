<template>
  <component :is="_renderSelsect"/>
</template>
<script setup lang="jsx">
import {Input, Select} from 'ant-design-vue'
import {Icon} from '..'
import {objectFuncs} from "@amix/tools"
import {DownOutlined} from '@ant-design/icons-vue'
import {getComponentLangData} from '../../utils/lang';
import AssistTooltip from '../assisttooltip';
import Tag from './Tag';

const COMPONENT_NAME = 'RoSelect'
defineOptions({
  name: COMPONENT_NAME
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
// const {isModal} = inject('modalContext',{})

const Option = Select.Option
const {filterProps} = objectFuncs

const props = defineProps({
  //指定可选项标识字段，作用等效于主键
  optionField: {
    type: String,
    default: 'code'
  },
  //指定可选项名称字段
  optionName: {
    type: String,
    default: 'name'
  },
  //可选项数据源
  options: {
    type: Array,
    default: () => []
  },
  //组件的值
  value: {
    type: String,
    default: null
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //包含禁用字段的可选项数据源
  optionDisabled: {
    type: Array
  },
  //自定义样式
  style: {
    type: Object
  },
  //悬浮框弹出时,是否自动调整位置
  disabledcontainer: {
    type: [Boolean, String],
    default: true
  },
  record: {
    type: Object
  },
  //主键
  majorKey: {
    type: String
  },
  //容器的id,用于指定组件作用的父级容器
  containerId: {
    type: String
  },
  //值改变时的回调函数
  onChange: {
    type: Function
  },
  //输入框占位符
  placeholder: {
    type: String
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //如果值为true，表示该控件用在列表上
  valuenullholder: {
    type: String
  },
  //组件的数据模板
  item: {
    type: Object
  },
  //设置表单状态的函数（内部使用)
  setFormState: {
    type: Function
  },
  //自定义样式名
  className: {
    type: String
  },
  //选择框弹出的位置
  placement: {
    type: String
  },
  // 是否以tag形式展示
  tag: {
    type: Boolean
  },
  allowClear: {
    type: Boolean,
    default:false
  },
  showDefault:{
    type:Boolean,
    default:false
  }
})
const attrs = useAttrs()
const state = reactive({
  value: props.value,
  iconType: false,
  options:props.options
})
watch(
    () => props.value,
    (newValue, oldValue) => {
      if (newValue !== oldValue) {
        state.value = newValue
      }
    }
)
watch(
    () => props.options,
    (newOptions, oldOptions) => {
        state.options = newOptions
    },{deep:true}
)

/* eslint-disable */
const handleChange = (value, option, row) => {
  const label = state.options.filter((fit) => fit.value === value);
  state.value = value;
  if (value) {
    props.onChange && props.onChange(value, option.value && option.key, label, row);
  } else {
    props.onChange && props.onChange(null, undefined, label, row);
  }
  // props.setFormState && props.setFormState(props.item.code, value);
};

const renderOption = () => {
  const optionDefault = (
      <Option key={Math.uuid()} value={null}>
        {getComponentLangData().pleaseSelect}
      </Option>
  );

  const children = props.showDefault?[optionDefault]:[];
  // let {code = []} = getComponentLangData;
  // // 国际化代码
  // state.options.map((item) => {
  //   if (item?.nameI18nCode) {
  //     let codes = item.nameI18nCode.split(".")[1] || item.code;
  //     let i18nCon = item.nameI18nCode.split(".")[0] || "";
  //     item.name = code[i18nCon]?.[codes] || item.name;
  //     return item;
  //   }
  // });

  if (state.options && state.options[0] instanceof Object) {
    state.options.map((item) => {
      let className = ''

      if(!['0','2'].includes(item.status)|| state.value===item[props.optionField]){
        if(['0','2'].includes(item.status)){
          className='';
        }
        children.push(
            <Option
                key={item[props.optionField]}
                disabled={
                    props.optionDisabled &&
                    props.optionDisabled.includes(item[props.optionField])
                }
                value={item[props.optionField]}
                label={item[props.optionName]}
            >
              <div class={className} title={item[props.optionName]}>{item[props.optionName]}</div>
            </Option>
        );
      }



    });
  } else {
    for (let i = 0; i < state.options.length; i++) {
        children.push(
            <Option
                key={state.options[i]}
                value={state.options[i]}
                disabled={
                  props.optionDisabled &&
                  props.optionDisabled.includes(state.options[i])
                }
                label={item[props.optionName]}
            >
          {state.options[i]}

            </Option>
        )
    }
  }
  return children;
};
/* eslint-disable */

const renderReadingAndReadOnly = () => {
  const valueHolder = props.valuenullholder
      ? props.valuenullholder
      : valueNullHolder;
  let valueX = state.value;

  if (state.options && state.options[0] instanceof Object) {
    for (let i = 0; i < state.options.length; i++) {
      if (state.options[i][props.optionField] === state.value) {
        valueX = state.options[i][props.optionName];
      }
    }
  }

  if (props.reading) {
    const retStyle = !props.isTable
        ? {
          paddingBottom: "10px",
          height: "auto",
          lineHeight: "22px",
          paddingTop: "10px",
          whiteSpace: "pre-wrap",
          wordWrap: "break-word",
        }
        : {};
    return !props.isTable && !valueX ? (
        <div
            class={`${_prefix}-under-line-${readingInfoUnderLine}`}
            style={{color: "rgba(150,150,150,0.25)"}}
        >
          {valueHolder}
        </div>
    ) : (
          <div
              class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}
              style={retStyle}
          >
            {valueX ? (props.tag ? <Tag title={valueX}>{valueX}</Tag>:valueX) : valueX===undefined||valueX===null?valueHolder:valueX}
          </div>
    );
  } else {
    return (
        <Input
            readOnly={props.readOnly}
            disabled={props.readOnly}
            placeholder={valueHolder}
            style={props.style || null}
            class={props.readOnly ? `${_prefix}-readonly-input ${_prefix}-select-${layoutSize} ${props.className}` : `${_prefix}-select-${layoutSize} ${props.className}`}
            suffix={<Icon type="Icon-Btn-Select-Down-Disable" style={{fontSize: '18px', color: "rgba(0,0,0,.25)"}}/>}
            value={valueX}
        />
    );
  }
};




const _renderSelsect = () => {
  if (props.reading || props.readOnly) {
    return renderReadingAndReadOnly();
  }
  return (
      <Select
          {...filterProps(props, [
            "reading",
            "optionField",
            "optionName",
            "isTable",
            "options",
            "item",
            "prefix",
            "onChange"
          ])}
          {...attrs}
          style={{width: "100%", ...props.style}}
          class={`${_prefix}-select-${layoutSize} ${props.className} ${!state.value && `${_prefix}-select-placeholder`}`}
          onChange={(value, options) =>
              handleChange(
                  value,
                  options,
                  props.majorKey && props.record[props.majorKey]
              )
          }
          value={state.value}
          showSearch
          onDropdownVisibleChange={(open)=>{
            state.options = state.options.filter(i=>!i.status||i.status=='1')
          }}
          size='small'
          placeholder={props.placeholder || '请选择'}
          disabled={props.readOnly}
          optionFilterProp="label"
          placement={props.placement}
          /* suffixIcon={state.iconType ? <Icon style={{fontSize: '16px'}} type={'Icon-Form-Input-Search-Nomal'}/> :
              <DownOutlined/>} */
          allowClear={props.item?.elementUIHint?.allowClear || props.allowClear}
          //getPopupContainer={triggerNode =>(isModal || (props.isTable && !isModal)) ? document.body: triggerNode.parentElement}//下拉弹层固定在触发器的容器上
      >
        {renderOption()}
      </Select>
  );
};
</script>
<style lang="less">
@import url('./style/index.less');
</style>
