<template>
  <component v-if="props.dataForm" :is='renderForm'></component>
</template>
<script lang="jsx" setup>
import {Button, Form} from 'ant-design-vue'

import {listener, objectFuncs} from "@amix/tools"
import {compareObj} from '../../utils/func'
import {useAppStore} from '@/stores/app'
import FormItemCol from './FormItemCol.vue'
import {getComponentLangData} from '../../utils/lang'
import FormItemCom from './FormItemCom'
import FormItemGroupTemplateCom from './FormItemGroupTemplateCom'
import * as component from "../index";
import { onUnmounted } from 'vue'

const {labelWidth, labelAlign, _prefix} = inject('GLOBAL_CONFIG', {})
const {getValue} = objectFuncs
const {addOnResize} = listener

provide('FormProvide', {infoParent: true})
const {infoParent} = inject('FormProvide', {})
const blockId = inject('blockId', null)
const navigationType = inject('navigationType', {})
const store = useAppStore()
const  _this  = getCurrentInstance().proxy;
const emit = defineEmits(['change'])
const props = defineProps({
  dataForm: Object,
  navigationRight: Boolean,
  navigationLeft: Boolean,
  groupLangData: Object,
  offsetTop: Number,
  offsetLeft: Number,
  labelWidth: [Boolean, String],
  initialValue: Object,
  tableBorder: Boolean,
  labelAlign: String,
  reading: Boolean,
  params: Object,
  dataFormId: String,
  formState: Object,
  valuenullholder: String,
  validateResult: Object,
  groupTemplates: Object,
  onValuesChange: Function,
  dict: Object,
  setFormState: Function,
  compareColumn: Number,
  containerId: String,
  customLayout: {
    type: Object,
    default: () => {
    }
  },
  validates: {
    type: Object,
    default: () => {
    }
  },
  valueTips:{},
  compareL:Boolean,
  compareR:Boolean,
  compareId:String,
  showDiff:Boolean,
  diffItems:Array,
  columnNumber:Number
})

const instanceRef = ref(null)
const formInstance = ref(null)
let removeOnResize = null
const attrs = useAttrs()
const state = reactive({
  modelRef: {
    ...props.formState
  },
  width: '',
  spanW: 0,
  widthFlag: true,
  compareObj:[]
})

const rulesRef = reactive({});

const groups = computed(() => {
  const groups = {}
  if (Object.keys(props.dataForm).length > 0) {
    const {elements = []} = props.dataForm
    // elements = elements.filter(item => item.elementUIHint.visible);
    if (elements.some(ele => getValue(props.groupLangData, ele.groupI18nCode || '') || ele.group)) {
      // 如果有分组存在，根据分组进行过滤
      elements.forEach((ele) => {
        let groupName = getValue(props.groupLangData, ele.groupI18nCode || '') || ele.group || '10000: '
        if (groups[groupName]) {
          groups[groupName].push(ele)
        } else {
          groups[groupName] = [].concat(ele)
        }
      })
    } else {
      groups.noGroup = elements
    }
  }
  return groups
})

const align = computed(() => {
  const align = props.labelAlign || labelAlign
  const prefix = `${_prefix}-info`
  switch (align) {
    case 'left':
      return prefix + '-align'
    case 'right':
      return prefix + '-right'
    case 'spaceBetween':
      return prefix + '-between'
    default:
      return ''
  }
})

const anchorType = computed(() => {
  if (props.navigationRight || navigationType?.navigationRight) {
    return 'right'
  } else if (props.navigationLeft || navigationType?.navigationLeft) {
    return 'left'
  }
  return ''
})

// 以props.formState数据为form的model数据
watch(() => props.formState, (newValue, oldValue) => {
  Object.keys(newValue).map(key => {
    state.modelRef[key] = newValue[key]
    
  })
  exceCompare()
}, {deep: true})

watch(
    () => props.dataForm, () => {
      _checkWidth()
      _renderAnchor()
    }
)

onMounted(() => {
  // 将当前的详情以及分组信息传递到最上层组件的tab组件，由tab去渲染详情的分组界面）
  _renderAnchor()
  _checkWidth()
  removeOnResize = addOnResize(_checkWidth)
  exceCompare()
})

onUnmounted(() => {
  removeOnResize()
  if(props.compareId){
    store.deleteCompareData(props.compareId);
  }
  })

const {resetFields, validate, validateInfos} = Form.useForm(state.modelRef, rulesRef, {
  onValidate: (...args) => {},
});

const exceCompare = () =>{
  const {getCompareData,setCompareData} = store;
  const {compareId,compareL,compareR} = props;
  if(compareId){
    setCompareData(compareId,compareL?'left':'right',state.modelRef) 
    let compareData = getCompareData(compareId);
    console.log('compareData',compareData);
  //两个对比表单均加载完成
  if(Object.keys(compareData).length===2){
   state.compareData = compareObj(compareData['left'],compareData['right'])
  }
 
  }
}
// 渲染导航
const _renderAnchor = () => {
  
  if (!infoParent&&Object.keys(groups).length>0) {
    // 详情界面则传递详情分组信息
    _this.$renderAnchor(
        'info',
        groups.value,
        blockId,
        instanceRef.value,
        anchorType.value,
        props.offsetTop,
        props.offsetLeft
    )
  }
}
// 计算分组
const _getWidthCheck = (colNumber) => {
  const baseWidth = 380
  const tempColNumber = parseInt(colNumber, 10)
  const tempArray = []
  for (let i = 0; i < tempColNumber; i++) {
    tempArray.push(baseWidth * (i + 1))
  }
  return tempArray
}

// 计算宽度
const _checkWidth = () => {
  // state.widthFlag &&
  // setTimeout(() => {
      const instanceWidth = instanceRef?.value?.offsetWidth
      const {formUIHint = {}} = props.dataForm;
      if (instanceWidth) {
        const widths = _getWidthCheck(formUIHint.columnNumber === 99 ? 1 : formUIHint.columnNumber || 1)
        let allWidth = ''
        let allSpan = 0;
        widths.forEach((w, index) => {
          if (index === 0 && instanceWidth < w) {
            allWidth = '100%'
            allSpan = 24
          } else if (
              index !== 0 &&
              instanceWidth > widths[index - 1] &&
              instanceWidth < w
          ) {
            allWidth = `${100 * (1 / index)}%`
            allSpan = 24 * (1 / index);
          }
        })
        state.width = allWidth
        state.spanW = allSpan
        // state.widthFlag = true
      } else {
        // state.widthFlag = true
      }
   
  // }, 150)
  // state.widthFlag = false
}

// 获取表单标签宽度
const _getLabelWidth = (item) => {
  let width
  if (item.elementUIHint && item.elementUIHint.__editStyleFlag) {
    width = '0px'
  } else if (item.elementUIHint && item.elementUIHint.labelWidth) {
    width = item.elementUIHint.labelWidth
  } else {
    width = props.labelWidth || labelWidth || '142px'
  }
  return width
}


const handleSubmit = () => {
  validate()
      .then(() => {
        console.log('Form validated successfully');
        // 提交表单逻辑
      })
      .catch(errorInfo => {
        console.log('Form validate failed:', errorInfo);
      });
};

const resetForm = () => {
  resetFields();
};

const setRulesRef = (item) => {
  let rules = [{
    required: item.elementUIHint?.required,
    // type: _dataType(item.dataType, item),      Currency type="number" 校验有问题
    // message: `${I18N.lang === 'zhCN' ? item.name : item.code}${getComponentLangData().cannotEmpty}`,
    message: `此项必输`,
    trigger: ['change', 'blur'],
    
  },{
    trigger: ['change', 'blur'],
    validator:(a,b,c)=>{
      if(Array.isArray(b) && (!b?.[0] || b?.[0] == 0) && (!b?.[1] || b?.[1] == 0) && item.elementUIHint?.required){
        return Promise.reject("此项必填")
      }
      return Promise.resolve("")
    }
  }]
  if (item.validatorList && item.validatorList.length > 0) {
    const message =
        getComponentLangData?.message?.[props.dataFormId.split("-")[1]] || {};
    item.validatorList.map(v => {
      if (v.mode === "RegExp") {
        rules.push({
          pattern: new RegExp(v.expr),
          message:
              message[v.defaultMessageI18nCode] || v.defaultMessage,
        });
      } else if (v.mode === "JSFunction" && props.validates[v.expr]) {
        rules.push({
          asyncValidator: async (rule, value, callback) => {
            try {
              let res = await props.validates[v.expr](value, {
                ...state.modelRef,
                [item.code]: value
              })
              // 返回对象
              if (typeof res === 'object') {
                if(res.passed) {
                  return Promise.resolve();
                } else {
                  return Promise.reject(res.message ||
                    message[v.defaultMessageI18nCode] ||
                    v.defaultMessage);
                }
              }
              // 返回message字符串
              if (res) {
                return Promise.reject(res ||
                    message[v.defaultMessageI18nCode] ||
                    v.defaultMessage);
              } else {
                return Promise.resolve();
              }
            } catch (e) {
              return Promise.reject('校验异常');
            }
          }
        });
      }
    })
  }
  rulesRef[item.code] = rules
}

// 监听数据变化，触发change事件，更新外部info中的state.formState
const handleChange = (code, value) => {
  emit('change', {code, value})
  exceCompare()
}

// 获取数据类型
const _dataType = (type, item) => {
  if (type === 'Boolean') return 'boolean'
  switch (item.elementUIHint.editStyle) {
    case 'Integer':
    case 'Double':
      return 'number'
    default:
      return 'string'
  }
}

// 处理表单数据
const _structureFormData = (data, columns) => {
  const allArr = [];
  let currArr = [];
  let totalColSpan = 0;
  data.forEach((item, index) => {
    if (item.elementUIHint && item.elementUIHint.visible) {
      currArr.push(item);
      totalColSpan += item.elementUIHint.colspan;

      if (totalColSpan === columns) {
        allArr.push(currArr);
        currArr = [];
        totalColSpan = 0;
      }
      // 结合判断是否到达数组末尾和是否需要填充空项的逻辑
      if (index === data.length - 1) {
        _completeRow(currArr, columns, totalColSpan);
        allArr.push(currArr);
      }
    }
  });

  return allArr;
};

// 填充空项
const _completeRow = (currArr, columns, totalColSpan) => {
  if (totalColSpan < columns) {
    const emptyItems = columns - totalColSpan;
    // 使用扩展运算符简化数组的填充
    currArr.push(...Array(emptyItems).fill(''));
  }
};

const _renderFormGroup = (group) => {
  const display = groups.value[group].filter((item) => item.elementUIHint.visible).length !== 0 ? "" : "none";
  const template = props.groupTemplates[group] || props.groupTemplates[group.split(":")[0]];
  if (template) {
    return (
        <FormItemGroupTemplateCom
            initialValue={props.initialValue}
            groups={groups.value}
            group={group}
            groupTemplates={props.groupTemplates}
            key={group}
            legend={group}
        />
    );
  }
  return (
      <component.Fieldset
          class={infoParent ? "infoParent" : ""}
          legend={group}
          
          id={group}
          key={group}
          style={{display: display}}
      >
        <div class={`${_prefix}-info-container`}>
          {_renderFormItem(groups.value[group])}
        </div>
      </component.Fieldset>
  );
}

const _renderFormItem = (items) => {
  const {formUIHint = {}} = props.dataForm;
  if (props.tableBorder) {
    const strData = _structureFormData(
        items,
        formUIHint && formUIHint.columnNumber
    );
    return (
        <table border="1" class={`${_prefix}-table`}>
          <tbody>
          {
            strData.map((strDataItem, strDataIndex) => {
              return (
                  <tr key={strDataIndex}>
                    {strDataItem.map((item, index) => {
                      item && setRulesRef(item);
                      if (item) {
                        const labelWidth = _getLabelWidth(item);
                        return (
                            <td
                                key={item.sortCode}
                                colSpan={item.elementUIHint.colspan}
                                class={`${_prefix}-td`}
                            >
                              <FormItemCom
                                  {...props}
                                  {...attrs}
                                  labelWidth={labelWidth}
                                  compareData={state.compareData}
                                  item={item}
                                  dataType={_dataType(item.dataType, item)}
                                  labelPre={align.value}
                                  rulesRef={rulesRef}
                                  validateInfos={validateInfos}
                                  onChange={(val) => handleChange(item.code, val)}
                              />
                            </td>
                        );
                      } else {
                        return <td key={index} class={`${_prefix}-td`}/>;
                      }
                    })}
                  </tr>
              );
            })
          }
          </tbody>
        </table>
    );
  } else {
    let {dataForm = []} = getComponentLangData;
    return (
        <Row gutter={12} style={{width: '100%'}}>
          {
            items.map((item) => {
              item && setRulesRef(item);
              let customSpan = props.customLayout?.customSpan || 0;
              let exclude = props.customLayout?.exclude || [];
              if (customSpan && exclude.length) {
                if (exclude.includes(item.code)) {
                  customSpan = 0;
                }
              }
              let key = item.code;
              let dataFormId = item.dataformId;
              item.name = dataForm[dataFormId]?.[key] || item.name;
              const labelWidth = _getLabelWidth(item);
              let colSpan = item.elementUIHint.colspan || 1;
              let columnNumber = props.columnNumber||formUIHint.columnNumber || 1;
              if(props.columnNumber){
              formUIHint.columnNumber = columnNumber
              }else{
                if (formUIHint.columnNumber === 99) {
                if (window.screen.width === 1440) {
                  formUIHint.columnNumber = typeof (props.compareColumn) === 'number' && props.compareColumn === 2 ? parseInt(3 / props.compareColumn) : 3;
                } else if (window.screen.width > 1440) {
                  formUIHint.columnNumber = typeof (props.compareColumn) === 'number' && props.compareColumn === 2 ? 3 / props.compareColumn : 3;
                } else {
                  formUIHint.columnNumber = typeof (props.compareColumn) === 'number' && props.compareColumn === 2 ? 2 / props.compareColumn : 2;
                }
              }
              }
             
              {/* if(props.compareId){
                columnNumber =colSpan
              } */}
              return (
                  // <Form.Item label={item.name}  {...validateInfos[item.code]}>
                  //   <Input
                  //       value={state.modelRef[item.code]}
                  //       onChange={(e) => state.modelRef[item.code] = e.target.value}
                  //   />
                  // </Form.Item>
                 <FormItemCol
                      {...props}
                      {...attrs}
                      key={key}
                      formState={state.modelRef}
                      labelWidth={labelWidth}
                      item={item}
                      labelPre={align.value}
                      spanW={state.spanW}
                      colSpan={colSpan}
                      columnNumber={columnNumber}
                      customSpan={customSpan}
                      validateInfos={validateInfos}
                      onChange={(val) => handleChange(item.code, val)}
                      compareData={state.compareData}
                  />
              )
            })
          }
        </Row>
    )
  }
}


const renderForm = () => {
  return (
      <div className={`${_prefix}-info`} ref={instanceRef}>
        <Form ref={formInstance} model={state.modelRef} rules={rulesRef} >
          {
            !groups.value.noGroup ?
                Object.keys(groups.value).sort((a, b) => {
                  return a.split(':')[0] - b.split(':')[0];
                }).map(group =>
                    _renderFormGroup(group))
                : (
                    <div class={`${_prefix}-info-container ${_prefix}-info-cta${props.tableBorder ? 'table' : ''}`}>
                      {_renderFormItem(groups.value.noGroup || [])}
                    </div>)
          }
        </Form>
      </div>
  )
}

defineExpose({formInstance, validate, resetFields})
</script>

<style lang="less">
</style>
