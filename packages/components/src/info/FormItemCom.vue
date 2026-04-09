<template>
  <component :is="_renderFormItem"/>
</template>
<script setup lang="jsx">
import {Form, Tooltip, Input} from 'ant-design-vue'
import * as component from '../index'
import classNames from 'classnames'
import {objectFuncs} from "@amix/tools"
import {getComponentLangData} from '../../utils/lang';
import {resolveInnerComponent} from '../../utils/resolveComponent';
import { h, onUpdated } from 'vue';
const { infoReadingAsReadOnly } = inject('GLOBAL_CONFIG', {})

const {_prefix} = inject('GLOBAL_CONFIG', {})
const {getValue, filterProps} = objectFuncs

const props = defineProps({
  item: Object,
  validateResult: Object,
  reading: Boolean,
  labelWidth: {
    type: [Number, String]
  },
  initialValue: Object,
  dict: Object,
  labelPre: String,
  formState: Object,
  disabledContainer: {
    type: [Boolean, String]
  },
  nodeColor: String,
  formItemW: String,
  params: Object,
  dataFormId: String,
  valuenullholder: String,
  setFormState: Function,
  validateInfos: Object,
  dataType: String,
  resetFields: {
    type: [Array, String],
    default: () => []
  },
  containerId: String,
  otherLangData: Object,
  onChange: Function,
  valueTips:Object,
  showDiff:Boolean,
  compareData:Object
})
const defaultValue = computed(() => {
  let defaultVal
  if (props.initialValue[item.code] === 0) {
    defaultVal = 0
  } else if (props.initialValue[item.code]) {
    defaultVal = props.initialValue[item.code]
  } else {
    defaultVal = item.defaultValue
  }
  if (props.item.elementUIHint.editStyle === 'TreeSelect') {
    defaultVal = (defaultVal || props.formState[props.item?.code]) ?? ''
  }
  return defaultVal
})

const formItemKey = computed(() => {
  if (props.resetFields.includes(props.item.code)) {
    return Math.uuid()
  }
  return props.item.code
})

// 字典下拉项
const dictOptions = computed(() => {
  let tempDict = props.dict[props.item.code] || []
  if (
      props.item.elementUIHint.dict &&
      typeof props.item.elementUIHint.dict === 'function'
  ) {
    tempDict = props.item.elementUIHint.dict(tempDict)
  }
  return tempDict
})
// 左侧间距
const marginLeft = computed(() => _calcNodeMargin(props.item.elementUIHint))

// 组合表单项配置
const _getElementUIHint = (item) => {
  const {
    reading,
    params,
    dataFormId,
    valuenullholder,
    otherLangData: {prefix = {}, suffix = {}, placeholder = {}},
  } = toRefs(props)
  let htmlStyle = {}
  try {
    if (item.elementUIHint.editStyle === 'RadioBox') {
      htmlStyle = item.elementUIHint.htmlStyle && JSON.parse(item.elementUIHint.htmlStyle) || {};
    } else {
      htmlStyle = item.elementUIHint.htmlStyle && JSON.parse(item.elementUIHint.htmlStyle) || {width: '100%'};
    }
    if (htmlStyle.width) {
      const htmlStyleWidth = htmlStyle.width;
      const percentage = htmlStyleWidth.search('%');
      if (percentage > -1) {
        const percentNum = htmlStyleWidth.split('%')[0];
        if (percentNum > 100) {
          htmlStyle = {
            ...htmlStyle,
            width: '100%'
          };
        }
      }
    }
  } catch (e) {
    component.Modal.error({
      title: getComponentLangData().fieldInter,
      content: `${item.name}[${item.code}]${item.elementUIHint.htmlStyle}`
    })
  }
  let _suffix_, isTablePicker = false;
  if (typeof item.elementUIHint.suffix === 'function' && item.elementUIHint.suffix({...item, ...props})) {
    _suffix_ = item.elementUIHint.suffix({...item, ...props});
    isTablePicker = _suffix_.type.name === 'DataTablePicker' && item.elementUIHint.__suffixFlag;
  } else {
    _suffix_ = suffix[item.elementUIHint.suffixI18nCode] || item.elementUIHint.suffix
  }
  return {
    placeholder: getValue(
        {},
        item.elementUIHint.placeholderI18nCode || '',
        item.elementUIHint.placeholder || ''
    ),
    id: item.code,
    reading: infoReadingAsReadOnly ? false : item.elementUIHint.reading || reading.value,
    allowspace: item.elementUIHint.allowSpace || false,
    readOnly: infoReadingAsReadOnly ? item.elementUIHint.readonly || item.elementUIHint.reading || reading.value : item.elementUIHint.readonly,
    compPrefix: prefix[item.elementUIHint.prefixI18nCode] || item.elementUIHint.prefix,
    suffix: typeof item.elementUIHint.suffix === 'function' ?
        item.elementUIHint.suffix({...item, ...props}) :
        suffix[item.elementUIHint.suffixI18nCode] || item.elementUIHint.suffix,
    ellipsisIcon: isTablePicker,
    options: dictOptions.value,
    style: htmlStyle,
    dictCodeTreeLeafOnly: item.elementUIHint.dictCodeTreeLeafOnly,
    item,
    param: {
      params: params.value,
      dataFormId: dataFormId.value
    },
    valuenullholder: valuenullholder.value,
    dataType: props.dataType
  }
}

const withEnhancedProps = (com, currentProps) => {
  let flag = currentProps?.onChange;
  return {
    ...com, 
    props: flag ? {
      ...filterProps(currentProps, ['onChange']),
      onChange: function(value, ...args) {
        props.onChange(value);
        const ctx = this;
        currentProps.onChange.call(ctx, ...[value, ...args]);
      }
    } : {
      ...currentProps,
      onChange: props.onChange
    }
  }
}

// 获取模版信息获取组件
const _getComponent = (editStyle, value, item) => {
  let currentProps = {};
  let com = component.Text;
  let _dataFormat = undefined;
  if (typeof editStyle === 'string') {
    _dataFormat = item.elementUIHint.dataFormat;
    com = component[editStyle] || component.Text;
    if (editStyle === 'YearMonthPicker') {
      _dataFormat = 'YYYY-MM';
    }
    if(editStyle==='YearPicker'){
				_dataFormat = 'YYYY';
		}
    if(editStyle==='TimePicker'){
				if (_dataFormat === 'Time') {
					_dataFormat = 'HH:mm:ss';
					com = component.TimePicker;
				} else if (_dataFormat === 'DateTime') {
					_dataFormat = 'YYYY-MM-DD HH:mm:ss';
					com = component.DateTimePicker;
				}else{
					_dataFormat = 'HH:mm:ss'
				}
		}
    if (editStyle === 'DatePicker') {
      // _dataFormat = _dataFormat === 'Time' ? 'HH:mm:ss' : _dataFormat === 'DateTime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
      if (_dataFormat === 'Time') {
        _dataFormat = 'HH:mm:ss';
        com = component.TimePicker;
      } else if (_dataFormat === 'DateTime') {
        _dataFormat = 'YYYY-MM-DD HH:mm:ss';
        com = component.DateTimePicker;
      } else {
        _dataFormat = 'YYYY-MM-DD';
      }
    }
  } else if (typeof editStyle === 'function') {
    let temp = editStyle(value, item);
    currentProps = {...temp.props};
    com = withEnhancedProps(temp, currentProps);
    return {_dataFormat, Com: com,currentProps: {...filterProps(currentProps, ['onChange'])}};
  } else {
    let temp = resolveInnerComponent(editStyle);
    currentProps = {...temp.props};
    com = withEnhancedProps(temp, currentProps);
  }
  return {_dataFormat, Com: h(com,{onChange:props.onChange}), currentProps: {...filterProps(currentProps, ['onChange'])}};
};

// 计算marginLeft
const _calcNodeMargin = (value) => {
  let nodeMar = ''
  const htmlStyle =
      value && value.htmlStyle && JSON.parse(value.htmlStyle).width
  if (htmlStyle) {
    const percentage = htmlStyle.search('%')
    const pixel = htmlStyle.search('px')
    const ret = Object.prototype.toString.call(htmlStyle.width).slice(8, -1)
    const numValue =
        ret === Number
            ? htmlStyle
            : parseInt(htmlStyle.replace(/[^0-9]/gi, ''), 10)
    switch (value.editStyle) {
      case 'Text':
        if (pixel > -1) {
          nodeMar = value.suffix ? numValue - 170 + 60 : numValue - 170
        }
        if (percentage > -1) {
          nodeMar = value.suffix
              ? (numValue - 100) * 1.7 + 60
              : (numValue - 100) * 1.7
        }
        break
      case 'Select':
        if (pixel > -1) {
          nodeMar = numValue - 110
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 1.1
        }
        break
      case 'DatePicker':
        if (pixel > -1) {
          nodeMar = numValue - 200
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 2
        }
        break
      case 'TreeSelect':
        if (pixel > -1) {
          nodeMar = numValue - 165
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 1.65
        }
        break
      case 'YearMonthPicker':
        if (pixel > -1) {
          nodeMar = numValue - 200
        }
        if (percentage > -1) {
          nodeMar = (numValue - 100) * 2
        }
        break
      case 'CheckBox':
        break
      default:
        break
    }
    return `${nodeMar}px`
  }
  return nodeMar
}

// 获取对比组件
const _compareCom = (com, comProps) => {
  const commonProps = comProps;
  if (props.item.elementUIHint.editStyle === 'TreeSelect') {
    return <com
      value={props.formState[props.item.code] ?? { label: '', value: '' }}
      {...commonProps}
    />
  }
  // let value = ref(props.formState[props.item.code])
  // return <com value={value.value}/>
  if(props.item.elementUIHint.editStyle === 'Text'&&props.formState[props.item.code]&&props.reading){
    return <com
      value={props.formState[props.item.code]}
      {...commonProps}
  />
  }
  return <com
      value={props.formState[props.item.code]}
      {...commonProps}
  />
}
const _getValidateInfo = (fieldName) => {
  const { records = {} } = props.validateResult;
  let errors = [].concat((records[fieldName] || []).map((field) => field.message));
  const helpArr = [...new Set(([props.validateInfos[fieldName]?.help?.[0]] || []).concat(errors))];
  if(fieldName in props.valueTips) helpArr.push(<div style={{color:'#ff4d4f',fontSize:'12px'}}>{props.valueTips[fieldName]}</div>)
  return {
    ...props.validateInfos[fieldName],
    validateStatus: errors.length ? 'error' : props.validateInfos[fieldName]?.validateStatus,
    // 取第一个校验结果展示是因为多个报错信息展示不下
    help: helpArr?.[0] || helpArr?.[1],
  };
};

const _renderFormItem = () => {
  const {
    item,
    initialValue,
    labelPre,
    formState,
    labelWidth,
    disabledContainer,
    nodeColor,
    containerId
  } = toRefs(props)
  const curItemV = (formState.value && formState.value[item.value?.code])!==undefined? formState.value[item.value?.code]: initialValue.value[item.value.code]!==undefined?initialValue.value[item.value.code]:item.value.defaultValue
  const {Com, _dataFormat, currentProps} = _getComponent(
      item.value.elementUIHint.editStyle,
      curItemV,
      item.value
  )
  const comProps = reactive({
    ..._getElementUIHint(item.value),
    decimalDigits: item.value.decimalDigits,
    multiplier: item.value.multiplier,
    disabledcontainer: disabledContainer.value,
    // setFormState: props.setFormState,
    containerId: containerId.value,
  })
  if (_dataFormat) { // editStyle为函数时，即使通过props 传递format, 会被覆盖为undefined
    comProps['format'] = _dataFormat
  }
  const nodeStyle = nodeColor.value || 'rgba(150,150,150,0.8)'
  const finalClass = classNames({
    [`${_prefix}-item-warn`]: props.showDiff&&props.compareData&&props.compareData.includes(props.item.code),
    [`${_prefix}-item ${labelPre.value}`]: true,
    [`${_prefix}-item-required`]:props.validateInfos[props.item.code]?.['required']&&!(item.value.elementUIHint.readonly || item.value.elementUIHint.reading || comProps.reading),
    [`${_prefix}-itemTd`]: true,
    [`${_prefix}-itemArea`]:
    item.value.elementUIHint.editStyle === 'TextArea',
    [`${_prefix}-read`]: !comProps.reading,
    [`${_prefix}-reading`]: comProps.reading,
    [`${_prefix}-reading-itemArea`]: comProps.reading && item.value.elementUIHint.editStyle === 'TextArea',
    [item.value.elementUIHint.className]:item.value.elementUIHint.className
  })
  const validate = _getValidateInfo(item.value.code);
  return (
      <div key={formItemKey.value} style={{display: 'flex'}}>
        <div style={{width: (item.value.elementUIHint && item.value.elementUIHint.text)||(item.value.elementUIHint && item.value.elementUIHint.note)?'':'100%',flex:1, display: 'flex'}}>
          <Form.Item
              style={{marginBottom: 0,width:'100%'}}
              class={finalClass}
              labelCol={{
                style: {flex: `0 ${parseInt(labelWidth.value)}px`,display:item.value.elementUIHint.hiddenLabel ? 'none' : '',}
              }}
              name={item.value.code}
              validateFirst
              htmlFor={''}
              label={
                <>{                    
                    item.value.elementUIHint && item.value.elementUIHint.labelPrefix?item.value.elementUIHint.labelPrefix:''
                  }<span
                    class="formItemlabel"
                    style={{
                      width: `${parseInt(labelWidth.value) - 12}px`,
                      minWidth: `${parseInt(labelWidth.value) - 12}px`,
                      whiteSpace: 'pre-wrap',
                      display:'flex',
                      alignItems:'center'
                    }}
                >
                  <span>{item.value.elementUIHint.__editStyleFlag
                      ? ''
                      : `${getValue(getComponentLangData().value, item.value.nameI18nCode || '') ||
                      item.value.name.replace('\\n', '\n')
                      }`}</span>
                  {                    
                    item.value.elementUIHint && item.value.elementUIHint.labelSuffix?item.value.elementUIHint.labelSuffix:''
                  }
                </span></>
              }
              colon={false}
              {...validate}
          >
          {item.value.elementUIHint&&item.value.elementUIHint.tips?
              <Tooltip title={item.value.elementUIHint.tips} placement="top">
           {_compareCom(
                typeof Com === 'object'
                    ? <Com {...(typeof Com.type === 'string' ? {} : comProps)} />
                    : <Com {...(typeof Com.type === 'string' ? {} : comProps)} />,currentProps)}</Tooltip>
            :_compareCom(
                typeof Com === 'object'
                    ? <Com {...(typeof Com.type === 'string' ? {} : comProps)} />
                    : <Com {...(typeof Com.type === 'string' ? {} : comProps)} />,currentProps)}
                    {
                      item.value.elementUIHint&&item.value.elementUIHint.bottomTip?(<div style={{
                        position:'absolute',bottom:'-5px',height:'10px',color:'#F53D3D',fontSize:'12px',
                        whiteSpace:'nowrap'
                      }}>
                        {item.value.elementUIHint.bottomTip}
                        </div>):null
                    }
          </Form.Item>
        </div>

        {item.value.elementUIHint && item.value.elementUIHint.text
            ? (
                <div
                    style={{marginLeft: marginLeft.value, color: nodeStyle}}
                    class={`${validate.validateStatus === 'error'
                        ? `${_prefix}-info-item-container-err-text`
                        : `${_prefix}-info-item-container-text`
                    }`}
                >
                  {typeof item.value.elementUIHint.text === 'function' ? item.value.elementUIHint.text() :
                      resolveInnerComponent(item.value.elementUIHint.text)}
                </div>
            )
            : null}
        {item.value.elementUIHint && item.value.elementUIHint.note
            ? (
              <div
                    class={`${_prefix}-info-item-container-rightMark`}
                >
                  {typeof item.value.elementUIHint.note === 'function' ? item.value.elementUIHint.note() :
                      <Tooltip title={item.value.elementUIHint.note} placement="right">
                        <Icon type='gy-question' style={{marginTop:'8px',color:'#C5C5C5'}}/>
                      </Tooltip>}
              </div>
            )
            : null}
      </div>
  )
}
</script>
<style lang="less"></style>
