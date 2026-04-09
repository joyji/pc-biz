<template>
  <component :is="_getComponent"></component>
</template>
<script setup lang="jsx">
import { objectFuncs } from "@amix/tools";
import * as components from "..";
import classNames from "classnames";
import { computed, onUpdated, reactive, ref, watch , onUnmounted} from "vue";

const { getValue } = objectFuncs;
const props = defineProps({
  editable: Boolean,
  value: [String, Number],
  comp: String,
  onChange: Function,
  options: Array,
  elementUIHint: Object,
  column: Object,
  record: Object,
  help: Array,
  item: Object,
  param: Object,
  disabledContainer: Boolean,
  placeholderLangData: Object,
  id: String,
  wrapperNode: {
    type: Object,
    default: () => document.body
  }, 
});
const state = reactive({
  open:[...new Set((props.help || []).map((h) => h.message))].length ? true : false
})
let id;
watch(()=>props.help,(newHelp,oldhelp)=>{
  if([...new Set((newHelp || []).map((h) => h.message))].length){
    state.open = true;
    id = setTimeout(()=>{
      state.open = false
    },2000)
  }
})
onUnmounted(() => {
  id && clearTimeout(id)
})
const { layoutSize } = inject('GLOBAL_CONFIG', {})
let Comp = components[props.comp];
let _dataFormat = props.column.elementUIHint.dataFormat;
let _column = props.column,
  _format = _dataFormat;
/**
 * amixbuild配置：
 *    关于日期的editStyle：DatePicker  YearMonthPicker
 *    关于日期dataFormat：Date : 年月日；DateTime ：年月日时分秒；Time ：时分秒
 *
 *    1. editStyle值为YearMonthPicker时，不论dataFormat为任何值，显示时间格式是年月
 *    2. editStyle值为DatePicker时：
 *          dataFormat：Date 年月日
 *          dataFormat：DateTime 年月日时分秒
 *          dataFormat：Time 时分秒
 *
 *          dataFormat：any  年月日
 * **/
if (props.comp === "YearMonthPicker") {
  _format = "YYYY-MM";
  _column = {
    ..._column,
    elementUIHint: { ..._column.elementUIHint, dataFormat: _format },
  };
}
if (props.comp === 'YearPicker') {
  _format = 'YYYY';
  _column = {
    ..._column,
    elementUIHint: { ..._column.elementUIHint, dataFormat: _format },
  };
}
if (props.comp === "DatePicker") {
  _format =
    _dataFormat === "Time"
      ? "HH:mm:ss"
      : _dataFormat === "DateTime"
      ? "YYYY-MM-DD HH:mm:ss"
      : "YYYY-MM-DD";
  _column = {
    ..._column,
    elementUIHint: { ..._column.elementUIHint, dataFormat: _format },
  };
}
if (props.comp === 'TimePicker') {
  _dataFormat === "Time"
      ? "HH:mm:ss"
      : _dataFormat === "DateTime"
      ? "YYYY-MM-DD HH:mm:ss"
      : "YYYY-MM-DD";
    _column = {
    ..._column,
    elementUIHint: { ..._column.elementUIHint, dataFormat: _format },
  };
}
const disabledContainerV = props.disabledContainer;
const elementUIHintTmp = {
  placeholder: getValue(
    props.placeholderLangData,
    props.elementUIHint.placeholderI18nCode || "",
    props.elementUIHint.placeholder || ""
  ),
  reading: props.elementUIHint.reading,
  readOnly: props.elementUIHint.readonly,
  compPrefix: props.elementUIHint.prefix,
  suffix: props.elementUIHint.suffix,
  style:
    (props.elementUIHint.htmlStyle &&
      JSON.parse(props.elementUIHint.htmlStyle)) ||
    {},
  dictCodeTreeLeafOnly: props.elementUIHint.dictCodeTreeLeafOnly,
  decimalDigits: props.elementUIHint.decimalDigits,
  multiplier: props.elementUIHint.multiplier,
  tag: props.elementUIHint.tag,
};
const onChangeN = (e) => {
  if (e && typeof e === 'object') return;
  props.onChange && props.onChange(e);
  editV.value = e;
};
const comValue = ref(props.value)
const editV = ref(props.value)
if (elementUIHintTmp && elementUIHintTmp.style && !elementUIHintTmp.style.width) elementUIHintTmp.style.width = '100%';
if (props.column.elementUIHint.editStyle === 'TextArea') elementUIHintTmp.rows = 3;
const compProps = computed(() => ({
  ...elementUIHintTmp,
  id: props.id,
  disabledContainer: disabledContainerV,
  reading: !props.editable,
  record: props.record,
  column: props.column,
  onChange: (e) => onChangeN(e),
  options: props.options,
  item: props.item,
  param: props.param,
  isTable: true,
  allowClear: false,
  format:_format,
  changeOnSelect:true,
}));
watch(() => props.value, (newValue) => {
  comValue.value = newValue
})

const _getCompareCom = (com) => {
 return com
};

const _getComponent = () => {
  const mess = [...new Set((props.help || []).map((h) => h.message))];
  const showPopOver = !props.elementUIHint.isRequired && mess.length; 
  if(compProps.value.readOnly||compProps.value.reading){
    return <Comp {...compProps.value} value={comValue.value}/>
  }
  return (
    <>
      <components.Popover
          getPopupContainer={() => props.wrapperNode}
          placement="top"
          content={mess}
          overlayInnerStyle={{ padding: 0 }}
          overlayStyle={{display: showPopOver ? 'block' : 'none'}}
          open={state.open}
          destroyTooltipOnHide
        >
        <div class={`${classNames({"ro-data-table-td-required":props.elementUIHint.required &&props.editable &&!props.elementUIHint.isRequired,"ro-data-table-td-com": props.editable,})} ${mess.length ? 'editTableCell-error' : ''}`}>
          {_getCompareCom(<Comp {...compProps.value} value={comValue.value}/>)}
        </div>
      </components.Popover>
      {props.editable && !editV.value && props.comp === "Text" ? (
        <components.Icon
          type="Icon-Form-Edit2-Nomal"
          style={{
            position: "absolute",
            fontSize: "18px",
            zIndex: 2,
            right: "9px",
            top: layoutSize === "small" ? "4px" : "8px",
            color: mess.length ? "red" : "#ccc",
          }}
        />
      ) : null}
    </>
  );
};
</script>
<style lang=""></style>
