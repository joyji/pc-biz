<template>
    <component :is="_renderTree"/>
</template>
<script setup lang="jsx">
import { Tree, Tooltip } from 'ant-design-vue'
import { objectFuncs } from "@amix/tools"
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoTree'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { getValue } = objectFuncs

const TreeNode = Tree.TreeNode
const props = defineProps({
  needFormatData:{
  type:Boolean,
  default:false
  },
  defaultExpandAll:{
    type:Boolean,
    default:false
  },
  //设置字体大小
  size: {
    type: String,
    default: 'default'
  },
  //默认选中的树节点
  selectedKeys: {
    type:Array
  },
  fieldNames:{
    type:Object
  },
  //是否展示提示
  tooltip: {
    type:String
  },
  //树结构数据
  treeData: {
    type:Array
  },
  //点击树节点触发事件
  onSelect: {
    type:Function
  },
  showLine:{
    type:Boolean
  },
  expandedKeys:{
    type:Array
  },
  multiple:{
    type:Boolean,
    default:false
  },
  //是否可选中
  selectable:{
    type:Boolean,
    default:true
  },
  //树禁用
  disabled:{
    type:Boolean,
    default:false
  },
  autoExpandParent:{
    type:Boolean,
  }

})
const attrs = useAttrs()
const { proxy } = getCurrentInstance()
const _this = proxy
_this.launchFlag = true
const state = reactive({
  ...props
})

watch(
  () => [props.selectedKeys, props.treeData],
  (
    [newDefaultSelectedKeys, newTreeData],
    [oldDefaultSelectedKeys, oldTreeData]
  ) => {
    if (_this.launchFlag && newTreeData && newDefaultSelectedKeys && newDefaultSelectedKeys.length > 0) {
      const defaultSelectNode = _returnSelectedNodes(newDefaultSelectedKeys[0], newTreeData)
      const nodeStruct = {
        event: 'select',
        selected: true,
        selectedNodes: [{
          key: newDefaultSelectedKeys[0],
          props: defaultSelectNode
        }]
      }
      props.onSelect && props.onSelect(newDefaultSelectedKeys, nodeStruct)
      _this.launchFlag = false
    }
  }
)
onMounted(() => {
  if (_this.launchFlag && props.treeData && props.treeData.length > 0 && props.selectedKeys && props.selectedKeys.length > 0) {
    const defaultSelectNode = _returnSelectedNodes(props.selectedKeys[0], props.treeData)
    const nodeStruct = {
      event: 'select',
      selected: true,
      selectedNodes: [{
        key: props.selectedKeys[0],
        props: defaultSelectNode
      }]
    }
    props.onSelect && props.onSelect(props.selectedKeys, nodeStruct)
    _this.launchFlag = false
  }
})

/* eslint-disable */
const _returnSelectedNodes = (selectedKey, dataS) => {
        const keyRef = props.fieldNames.key.includes('.') ? props.fieldNames.key.split('.') : props.fieldNames.key;
        for  (let i = 0; i < dataS.length ; i++) {
            const item = dataS[i];
            const key = keyRef instanceof Array ? item[keyRef[0]][keyRef[1]] : item[keyRef];
            if (key === selectedKey) {
                return item;
            } else if (item[props.fieldNames.key]) {
                return _returnSelectedNodes(selectedKey, item[props.fieldNames.key])
            }
        }
    };

const showTooltip = (item, titleRef) => {
        if (props.tooltip && props.tooltip){
            return <Tooltip title={props.tooltip}>
              {titleRef instanceof Array ? item[titleRef[0]][titleRef[1]] : item[titleRef]}
            </Tooltip>;
        }
        return titleRef instanceof Array ? item[titleRef[0]][titleRef[1]] : item[titleRef];
    };
    /* eslint-disable */
const _renderTreeNode = (dataS) => {
        const { tree } = getComponentLangData;
        const titleRef = props.fieldNames.title.includes('.') ? props.fieldNames.title.split('.') : props.fieldNames.title;
        const keyRef = props.fieldNames.key.includes('.') ? props.fieldNames.key.split('.') : props.fieldNames.key;
        return dataS && dataS.map((item) => {
            const style = item.style ? item.style.color.split('#')[1] : 'unset';
            return (
                <TreeNode
                    {...item}                    
                    title={item.title || getValue(tree || {}, titleRef instanceof Array ? item[titleRef[0]]?.nameI18nCode || '' : item[titleRef].nameI18nCode || '', titleRef instanceof Array ? item[titleRef[0]][titleRef[1]] : item[titleRef])}
                    key={keyRef instanceof Array ? item[keyRef[0]][keyRef[1]] : item[keyRef]}
                    dataRef={item}
                    class={`${_prefix}-tree-treeNode-set${style}`}
                />
            );
        });
    };

const _renderTree=()=> {
    return (
      props.treeData && props.treeData.length > 0 ?
            <div class={`custom-tree-${props.size}`}>
                <Tree {...props} {...attrs} ref="Tree" showLine={true}>
                  
                </Tree>
            </div>
            :
            null
    );
  }
</script>
<style lang="less">
   @import url('./style/index.less');
</style>
