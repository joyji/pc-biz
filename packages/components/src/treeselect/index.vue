<template>
  <component :is="_renderTreeSelect"/>
</template>
<script setup lang="jsx">
import {TreeSelect} from 'ant-design-vue'
import {objectFuncs} from "@amix/tools"
import {AssistTooltip} from '..'
import {getDictItemTree} from '../../utils/base'
import {getComponentLangData} from '../../utils/lang';
import {watch} from 'vue';

const COMPONENT_NAME = 'RoTreeSelect'
defineOptions({
  name: COMPONENT_NAME
})

const {layoutSize, valueNullHolder, readingInfoUnderLine, _prefix} = inject('GLOBAL_CONFIG', {})
const {getValue} = objectFuncs

const props = defineProps({
  options: {
    type: Array,
    default: () => []
  },
  nodeTitle: {
    type: String,
    default: 'name'
  },
  nodeKey: {
    type: String,
    default: 'code'
  },
  value: {
    type: [String, Object]
  },
  readOnly: Boolean,
  reading: Boolean,
  valuenullholder: String,
  disabledcontainer: {
    type: Boolean,
    default: true
  },
  dictCodeTreeLeafOnly: Boolean,
  containerId: String,
  item: Object,
  param: Object,
  id: String,
  isTable: Boolean,
  params: String,
  onChange: Function,
  setFormState: Function,
  className: String,
  dataFormDictTree: {
    type: String,
    default: '/dataform/element-dict-tree'
  },
  multiple:{
    type:Boolean,
    default:false
  },
  //设置为true时，默认支持多选（antd）
  treeCheckable:{
    type:Boolean,
    default:false
  },
  //默认展开所有的树节点
  treeDefaultExpandAll:{
    type:Boolean,
    default:false
  },
  //默认展开的树节点
  treeDefaultExpandAllKeys:{
    type:Array
  },
  //定义选中项回填方式
  showCheckedStrategy:{
    type:String,
    default:'SHOW_CHILD'//SHOW_ALL,SHOW_PARENT
  },
  maxTagCount:{
    type:Number
  },
  showSearch:{
    type:Boolean,
    default:true
  },
  placeholder:{
    type:String,    
  }
})
const state = reactive({
  data: props.options,
  showPopover:false
})
const fullPath = ref([])
const findPath = (value, data) => {
  const sel = [];

  function loop(selected, children) {
    for (let i = 0; i < children.length; i += 1) {
      const item = children[i];
      if (selected === item[props.nodeKey]) {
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
onMounted(() => {
  if (props.item?.elementUIHint?.dictCodeMode === 'DictCode' && props.item?.elementUIHint?.dictCodeLazy && !props.isTable) {
    const lang = getComponentLangData?.code || {}
    const i18nDict = (data) => {
      return data.map((r) => ({
        ...r,
        name: getValue(lang, r.nameI18nCode || '') || r.name,
        children: r.children ? i18nDict(r.children) : null
      }))
    }
    getDictItemTree(props.dataFormDictTree, props?.param?.dataFormId ?? props.item.dataformId,
        props.id || props.item.code,
        _serializeParam(props?.param?.params ?? props.params))
        .then((result) => {
          const res = i18nDict(result)
          state.data = (props.item?.elementUIHint?.dict && props.item?.elementUIHint?.dict(res)) ?? res ?? []
        })
  }
  //消除浏览器自带提示信息
  const treeDom = document.querySelectorAll('.ro-tree-select')
  treeDom.forEach(eachNode => {
    eachNode.querySelector('.ant-select-selection-item')?.setAttribute('title', ' ');
  });
})
watch(() => props.value, (value, oldValue) => {
  if (value !== oldValue) {
    fullPath.value = findPath(value, state.data)
  }
}, {
  immediate: true
})
watch(() => props.options, (newOptions, oldOptions) => {
  state.data = newOptions

}, {
  immediate: true
})
const onChange = (value) => {
  props.onChange && props.onChange((value && value.value) || value)
  // props.setFormState && props.setFormState(props.item.code, (value && value.value) || value)
}
/* eslint-disable */
const _serializeParam = (params = {}, field) => {
  let str = '';
  if (typeof params === 'string') {
    str = params;
  } else {
    if (Array.isArray(params) && field) {
      params.forEach(p => {
        if (typeof p === 'string' || typeof p === 'number') {
          str = `${str};${field}=${p}`;
        }
      })
    } else {
      Object.keys(params).forEach(p => {
        if (Array.isArray(params[p])) {
          str = `${str};${_serializeParam(params[p], p)}`;
        } else {
          str = `${str};${p}=${params[p]}`;
        }
      })
    }
  }
  return encodeURIComponent(str.replace(/^;/g, ''));
};

const _changeValue = (dictCodeTreeFull) => {
  let path = fullPath.value.map(i => i[props.nodeTitle]).reverse();
  if (dictCodeTreeFull) {
    path = path.join(' / ');
  } else {
    path = path[path.length - 1];
  }
  return {value: props.value, label: path};
};
const _filterTreeNode = (inputValue = '', treeNode) => {  
  const value = treeNode.props.value || '';
  return value.includes(inputValue);
};
const _filterTreeOptions = (treeData = []) => {
  if (!treeData) {
    return [];
  }
  const pathFieldList = fullPath.value.map(i => i[props.nodeKey]).reverse();
  const newTreeData = [];
  treeData.forEach((item) => {
    const unValidItemStatusList = ['0', '2'];
    if (!unValidItemStatusList.includes(item.status) || pathFieldList.includes(item[props.nodeKey])) {
      let className = '';
      if (unValidItemStatusList.includes(item.status)) {
        className = 'invalid-option';
      }
      const title = className ?
          <span class={className}>{item[props.nodeTitle]}</span> :
          item[props.nodeTitle];
      newTreeData.push({
        ...item,
        children: _filterTreeOptions(item.children),
        [props.nodeTitle]: title,
      })
    }
  });
  return newTreeData;
}

const handleVisibleChange = (visible) => {  
  state.showPopover=visible;
}

//根据选中的keys，递归出名字和key
const findTitlesByKeys = (data, keys) => {
  const results = [];

  if(!keys || keys.length===0) return results;

  function recurse(nodes) {
    for (const node of nodes) {
      if (keys.includes(node[props.nodeKey])) {
        results.push({ label: node[props.nodeTitle], value: node[props.nodeKey] });
      }
      if (node.children) {
        recurse(node.children);
      }
    }
  }
  if(props.item?.elementUIHint?.dictCodeTreeFull){
    let path = fullPath.value.map(i => i[props.nodeTitle]).reverse();
    path = path.join(' / ');
    results.push({ label: path, value: keys });
  }else{
    recurse(data);
  }
  return results;
}

/* eslint-disable */
const _renderTreeSelect = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder;
  let styleObj = {};
  if (props.item?.elementUIHint?.htmlStyle && props.item?.elementUIHint?.htmlStyle !== '') {
    styleObj = Object.assign({}, styleObj, JSON.parse(props.item?.elementUIHint?.htmlStyle))
  }
  const tempValue = _changeValue(props.item?.elementUIHint?.dictCodeTreeFull);

  //只读的时候，鼠标悬停展示气泡
  if (props.reading) {
    const value = tempValue.value;
    let selectedNodes=findTitlesByKeys(state.data,props.value);
    //气泡里面展示全部选中的项的文本
    const popoverContent= selectedNodes.map(it=>it.label).join(',');

    //计算shortContent，仅展示在页面的文本（非气泡里面的文本）
    let label=selectedNodes.map(it=>it.label);    
    //没有设置maxTagCount时，限制只展示5个。【超出个数限制的，展示省略号，悬停才显示气泡】
    let limitLength=props.maxTagCount?props.maxTagCount:5;
    let suffix='';
    if(limitLength<label.length){
      label.length=limitLength;
      suffix='...';
    }
    else{
      state.showPopover=false
    }
    const shortContent= label&& label.join(',')+suffix;

    return (
        !props.isTable && !value ?
            <div class={`${_prefix}-under-line-${readingInfoUnderLine}`}
                 style={{color: 'rgba(150,150,150,0.4)'}}>{valueHolder}</div>
            :
            <Popover overlayClassName='tree-select-popover' onOpenChange={handleVisibleChange} open={state.showPopover} content={popoverContent}
            placement={'bottom'} trigger={'hover'} color={"#000"}>{shortContent}</Popover>
    )
  }

  //编辑状态
  return (
      <TreeSelect
      virtual={false}
          style={{...styleObj}}
          class={`${_prefix}-tree-select ${_prefix}-select-${layoutSize} ${props.className}`}
          value={((props.item?.elementUIHint?.dictCodeTreeFull && tempValue && tempValue.value) ? tempValue : tempValue.value) || {
            label: '',
            value: ''
          }}
          fieldNames={{
            label: props.nodeTitle,
            value: props.nodeKey,
            children: "children",
          }}
          readOnly={props.readOnly}
          disabled={props.readOnly}
          dropdownStyle={{minWidth: '300px', maxHeight: '400px', overflow: 'auto'}}
          treeData={state.data}
          allowClear={props.readOnly?false:true}
          onChange={onChange}
          labelInValue={props.item?.elementUIHint?.dictCodeTreeFull}
          getPopupContainer={triggerNode => {
            if (props.disabledcontainer) {
              return document.body;
            } else if (props.containerId) {
              return document.getElementById(props.containerId);
            }
            return triggerNode.parentNode;
          }}
          showSearch={props.showSearch}
          placeholder={'请选择'}
          filterTreeNode={_filterTreeNode}
          multiple={props.multiple}
          treeCheckable={props.treeCheckable}
          treeDefaultExpandAll={props.treeDefaultExpandAll}
          showCheckedStrategy={props.showCheckedStrategy}
          maxTagCount={props.maxTagCount}
      />
  );
}
</script>
<style lang="less">
.tree-select-popover{
.ant-popover-inner-content{
  padding: 0 !important;
  max-width: 500px;
  color: #fff !important;
}
}
</style>
