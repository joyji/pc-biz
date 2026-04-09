<template>
  <component :is="_renderCascader"/>
</template>
<script setup lang="jsx">
import {Cascader} from 'ant-design-vue'
import {objectFuncs} from "@amix/tools"
import {getDictItemTree} from '../../utils/base'
import {getComponentLangData} from '../../utils/lang';

const COMPONENT_NAME = 'RoCascader'
defineOptions({
  name: COMPONENT_NAME,
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const {getValue} = objectFuncs

const props = defineProps({
  //作为label的字段
  labelField: {
    type: String,
    default: 'name'
  },
  //作为value的字段
  valueField: {
    type: String,
    default: 'code'
  },
  //可选项数据源
  options: {
    type: Array,
  },
  //组件的模板数据
  item: {
    type: Object
  },
  id: {
    type: String
  },
  //请求可选项数据所必需的参数
  param: {
    type: Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //自定义样式
  style: {
    type: Object
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //组件的值
  value: {
    type: String
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String
  },
  //改变组件的值时触发事件
  onChange: {
    type: Function
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type: Function
  },
  //自定义类名
  className: {
    type: String
  },
  //悬浮框弹出时,是否自动调整位置
  disabledcontainer: {
    type: Boolean,
    default: true
  },
  //容器的id,用于指定组件作用的父级容器
  containerId: {
    type: String
  },
  //自定义后端数据请求
  dataFormDictTree: {
    type: String,
    default: '/dataform/element-dict-tree'
  },
  //允许选择父节点
  changeOnSelect:{
    type:Boolean,
    default:false
  }
})
const emit = defineEmits(['change']);
const state = reactive({
  data: props.options
})
const {proxy} = getCurrentInstance()
const _this = proxy
let cascaderThis = {}
cascaderThis.trees = []
onMounted(() => {
  if (
      props.item.elementUIHint.dictCodeMode === 'DictCode' &&
      props.item.elementUIHint.dictCodeLazy &&
      !props.isTable
  ) {
    const lang = getComponentLangData?.code || {}
    const i18nDict = (data) => {
      return data.map((r) => ({
        ...r,
        name: getValue(lang, r.nameI18nCode || '') || r.name,
        children: r.children ? i18nDict(r.children) : null
      }))
    }
    getDictItemTree(
        props.dataFormDictTree,
        props.param.dataFormId,
        props.id || props.item.code,
        _serializeParam(props.param.params || {})
    ).then((result) => {
      const res = i18nDict(result)
      state.data =
          (props.item.elementUIHint.dict && props.item.elementUIHint.dict(res)) ||
          res
    })
  }
})
watch(
    () => props.value,
    (newValue, oldValue) => {
      console.log(newValue, oldValue, 'ss')
      if (newValue !== oldValue) {
        if (newValue !== cascaderThis.changeValue) {
          cascaderThis.trees = []
          cascaderThis.flag = true
        }
      }
    }
)
watch(()=>props.options,(newOptions,oldOptions)=>{
  state.data = newOptions
},{deep:true})

/* eslint-disable */
const _serializeParam = (params = {}, field) => {
  let str = "";
  if (typeof params === "string") {
    str = params;
  } else {
    if (Array.isArray(params) && field) {
      params.forEach((p) => {
        if (typeof p === "string" || typeof p === "number") {
          str = `${str};${field}=${p}`;
        }
      });
    } else {
      Object.keys(params).forEach((p) => {
        if (Array.isArray(params[p])) {
          str = `${str};${_serializeParam(params[p], p)}`;
        } else {
          str = `${str};${p}=${params[p]}`;
        }
      });
    }
  }
  return encodeURIComponent(str.replace(/^;/g, ""));
};
const _optChildren = (children, data, allData, value) => {
  if (children.length === 1) {
    data.push(children[0].code);
    if (children[0].children && value !== children[0].code) {
      _optChildren(children[0].children, data, allData, value);
    }
  } else {
    children.forEach((opt) => {
      let tempData = [].concat(data);
      tempData.push(opt.code);
      if (opt.children && value !== opt.code) {
        _optChildren(opt.children, tempData, allData, value);
      }
      allData.push(tempData);
    });
  }
};
const transformTree = () => {
  const data = [];
  let tempOptions;
  if (cascaderThis.flag) {
    tempOptions = [].concat(state.data);
  } else {
    tempOptions = [].concat(props.options);
  }
  tempOptions.forEach((opt) => {
    let tempData = [];
    tempData.push(opt.code);
    if (opt.children && props.value !== opt.code) {
      _optChildren(opt.children, tempData, data, props.value);
    }
    data.push(tempData);
  });
  if (props.value) {
    return data.filter((d) => d.includes(props.value))[0] || [];
  }
  return [];
};
const findPath = (value, data) => {
  const sel = [];

  function loop(selected, children) {
    for (let i = 0; i < children.length; i += 1) {
      const item = children[i];
      if (selected === item[props.valueField]) {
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
      .map((i) => i[props.labelField])
      .reverse();
  if (props.item.elementUIHint.dictCodeTreeFull) {
    return path.join(" / ");
  }
  return path[path.length - 1];
};
const _onChange = (value, trees) => {
  cascaderThis.trees = trees && trees.map((tree) => tree[props.valueField]);
  cascaderThis.changeValue = value && value[value.length && value.length - 1];
  emit('change', cascaderThis.changeValue)
  // props.onChange && props.onChange(cascaderThis.changeValue);
  // props.setFormState && props.setFormState(props.item.code, cascaderThis.changeValue)
};
const _displayRender = ({labels, selectedOptions}) => {
  if (props.item.elementUIHint.dictCodeTreeFull) {
    return labels.join(" / ");
  }
  return [labels[labels.length - 1]];
};
const _renderCascader = () => {
  const data = cascaderThis.trees && cascaderThis.trees.length > 0 ? cascaderThis.trees : transformTree();
  const valueHolder = props.valuenullholder
      ? props.valuenullholder
      : valueNullHolder;
  if (props.reading) {
    return !props.isTable && !props.value ? (
        <div
            style={{color: "rgba(150,150,150,0.4)"}}
            class={`${_prefix}-under-line-${readingInfoUnderLine}`}
        >
          {valueHolder}
        </div>
    ) : (
        <div
            class={`${_prefix}-under-line-${
                !props.isTable && readingInfoUnderLine
            }`}
        >
          {(props.value && _getName(props.value, state.data))||valueHolder}
        </div>
    );
  }
  return (
      <Cascader
          readOnly={props.readOnly}
          options={state.data}
          fieldNames={{
            label: props.labelField,
            value: props.valueField,
            children: "children",
          }}
          showSearch
          class={`${_prefix}-select-${layoutSize} ${props.className}`}
          style={props.style}
          placeholder={getComponentLangData().pleaseSelect}
          value={data}
          onChange={_onChange}
          displayRender={_displayRender}
          disabled={props.readOnly}
          changeOnSelect={props.changeOnSelect}
          getPopupContainer={triggerNode => {
            if (props.disabledcontainer) {
              return document.body;
            } else if (props.containerId) {
              return document.getElementById(props.containerId);
            }
            return triggerNode.parentNode;
          }}
      />
  );
};
</script>
<style lang="less">
</style>
