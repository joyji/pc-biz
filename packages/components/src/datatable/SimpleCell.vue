<template>
    <component :is="getComponent"></component>
</template>
  <script setup lang="jsx">
  import { Tooltip } from 'ant-design-vue'
  import { objectFuncs } from "@amix/tools"
  import numeral from 'numeral'
  import EditComp from './editcomp.vue'
  import dayjs from 'dayjs'
  import { AssistTooltip } from '..';
  const { _prefix } = inject('GLOBAL_CONFIG', {})
  const { getValue } = objectFuncs
  
  let flag = true
  const props = defineProps({
    editable: Boolean,
    value: {
      type: [String, Number]
    },
    tipsLangData: Object,
    comp: String,
    onChange: Function,
    options: Array,
    elementUIHint: Object,
    column: Object,
    record: Object,
    help: Array,
    item: Object,
    param: Object,
    disabledContainer: {
      type: [Boolean, String]
    },
    placeholderLangData: Object,
    id: String
  })
  const getDecimalDigits = (value) => {
  const newValue = value || 2
  let result = ''
  for (let i = 0; i < newValue; i++) {
    result = result + '0'
  }
  return result
}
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
  const { options } = props;
  const displayValueArr = [];
  value && value.forEach((item) => {
    options.forEach((option) => {
      if (option['code'] === item) {
        displayValueArr.push(option['name']);
      }
    });
  });
  return displayValueArr;
};
const _changeString2Array = (str) => {
  if (Array.isArray(str)) {
    return str;
  }
  if (!str) {
    return [];
  }
  return str && str.split && str.split(',');
};
const findPath = (value, data) => {
  const sel = [];

  function loop(selected, children) {
    for (let i = 0; i < children.length; i += 1) {
      const item = children[i];
      if (selected === item['code']) {
        sel.push(item);
        return;
      }
      if (item.children) {
        loop(selected, item.children, item);
        if (sel.length) {
          sel.push(item);
          return;
        }
      }
    }
  }

  loop(value, data);
  return sel;
};
const _getName = (value, data) => {
  let path = findPath(value, data)
      .map((i) => i['name'])
      .reverse();
  if (props.elementUIHint.dictCodeTreeFull) {
    return path.join(" / ");
  }
  return path[path.length - 1];
};
const tranValue = ()=>{
  let value = props.value
  let comp = props.comp;
  if(comp==='Currency'){
    let roDecimalDigits = props.elementUIHint.decimalDigits < 0 ? 2 : props.elementUIHint.decimalDigits
    let roMultiplier = props.elementUIHint.multiplier < 0 ? 1 : props.elementUIHint.multiplier
    value = (props.value === null || props.value === ''|| props.value === undefined) ? '--' : roDecimalDigits==0?numeral(props.value / roMultiplier).format('0,0'):numeral(props.value / roMultiplier).format('0,0.' + getDecimalDigits(roDecimalDigits))
    return value
  }
  if(comp==='SelectMulti'){
    value=_changeArray2String(_constructReadingValue(_changeString2Array(value)))||'--'
    return value
  }
  if(comp==='Cascader'){
    value = _getName(value,props.options)
    return value
  }
  if(comp==='Text'){
    return value
  }
  if(comp==='DatePicker'){
    let format  =
    props.elementUIHint.dataFormat === "Time"
      ? "HH:mm:ss"
      : props.elementUIHint.dataFormat === "DateTime"
      ? "YYYY-MM-DD HH:mm:ss"
      : "YYYY-MM-DD";
    value = value ? dayjs(new Date(value)).format(format):'--'
    return value
  }
  
  if(value&&props.options&&props.options.length>0){
    value = props.options.find(i=>i.code===props.value)?.['name']
    return value
  }
  return value
}
//简单table 渲染时，去除最外层的div,解决列伸缩单元格内容自适应问题
// <div  style={props.elementUIHint.htmlStyle &&JSON.parse(props.elementUIHint.htmlStyle)}>
//         <AssistTooltip title={value}>{value}</AssistTooltip>
//     </div>

  const getComponent = () => {
    let value = tranValue()
    let style=props.elementUIHint.htmlStyle ?JSON.parse(props.elementUIHint.htmlStyle) :{}
    if(value){
        return <AssistTooltip title={value} style={props.elementUIHint.htmlStyle &&JSON.parse(props.elementUIHint.htmlStyle)}>{value}</AssistTooltip>
    }else{
      return <div style={style}>{'--'}</div>
        // return   <div style={props.elementUIHint.htmlStyle &&JSON.parse(props.elementUIHint.htmlStyle)}>{'--'}</div>
    }
  
    
  }
  </script>
  <style lang="">
  
  </style>
  