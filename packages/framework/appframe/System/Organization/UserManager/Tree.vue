<template>
    <component :is="_renderTree"/>
</template>
<script setup lang="jsx">
import { Tree, Tooltip } from 'ant-design-vue'
import { objectFuncs } from "@amix/tools"
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { getValue } = objectFuncs

const TreeNode = Tree.TreeNode
const props = defineProps({
  //树节点标题
  nodeTitle: {
    type: String,
    default: 'title'
  },
  //树节点key
  nodeKey: {
    type: String,
    default: 'key'
  },
  //子节点属性名
  childrenKey: {
    type: String,
    default: 'children'
  },
  //设置字体大小
  size: {
    type: String,
    default: 'default'
  },
  //默认选中的树节点
  defaultSelectedKeys: {
    type:Array
  },
  //是否展示提示
  tooltip: {
    type:String
  },
  //树结构数据
  dataSource: {
    type:Array
  },
  //点击树节点触发事件
  onSelect: {
    type:Function
  }
})
const attrs = useAttrs()
const { proxy } = getCurrentInstance()
const _this = proxy
_this.launchFlag = true

watch(
  () => [props.defaultSelectedKeys, props.dataSource],
  (
    [newDefaultSelectedKeys, newDataSource],
    [oldDefaultSelectedKeys, oldDataSource]
  ) => {
    if (_this.launchFlag && newDataSource && newDefaultSelectedKeys && newDefaultSelectedKeys.length > 0) {
      const defaultSelectNode = _returnSelectedNodes(newDefaultSelectedKeys[0], newDataSource)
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
  if (_this.launchFlag && props.dataSource && props.dataSource.length > 0 && props.defaultSelectedKeys && props.defaultSelectedKeys.length > 0) {
    const defaultSelectNode = _returnSelectedNodes(props.defaultSelectedKeys[0], props.dataSource)
    const nodeStruct = {
      event: 'select',
      selected: true,
      selectedNodes: [{
        key: props.defaultSelectedKeys[0],
        props: defaultSelectNode
      }]
    }
    props.onSelect && props.onSelect(props.defaultSelectedKeys, nodeStruct)
    _this.launchFlag = false
  }
})

/* eslint-disable */
const _returnSelectedNodes = (selectedKey, dataS) => {
        const keyRef = props.nodeKey.includes('.') ? props.nodeKey.split('.') : props.nodeKey;
        for  (let i = 0; i < dataS.length ; i++) {
            const item = dataS[i];
            const key = keyRef instanceof Array ? item[keyRef[0]][keyRef[1]] : item[keyRef];
            if (key === selectedKey) {
                return item;
            } else if (item[props.childrenKey]) {
                return _returnSelectedNodes(selectedKey, item[props.childrenKey])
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
        const titleRef = props.nodeTitle.includes('.') ? props.nodeTitle.split('.') : props.nodeTitle;
        const keyRef = props.nodeKey.includes('.') ? props.nodeKey.split('.') : props.nodeKey;
        return dataS && dataS.map((item) => {
            const style = item.style ? item.style.color.split('#')[1] : 'unset';
            // 国际化代码
                item.value.name =  item.value.name
            if (item[props.childrenKey] && item[props.childrenKey].length > 0) {
                item[props.childrenKey].map(v=>{
                        v.value.name = v.value.name
                })
                return (
                    <TreeNode
                        {...item}
                        title={item?.value?.name || getValue({}, titleRef instanceof Array ? item[titleRef[0]]?.nameI18nCode || '' : item[titleRef].nameI18nCode || '', titleRef instanceof Array ? item[titleRef[0]][titleRef[1]] : item[titleRef])}
                        key={keyRef instanceof Array ? item[keyRef[0]][keyRef[1]] : item[keyRef]}
                        dataRef={item}
                    >
                        {_renderTreeNode(item[props.childrenKey])}
                    </TreeNode>
                );
            }
            return (
                <TreeNode
                    {...item}
                    // title={getValue(tree || {}, titleRef instanceof Array ? item[titleRef[0]]?.nameI18nCode || '' : item[titleRef].nameI18nCode || '', titleRef instanceof Array ? item[titleRef[0]][titleRef[1]] : item[titleRef])}
                    title={item?.value?.name || getValue({}, titleRef instanceof Array ? item[titleRef[0]]?.nameI18nCode || '' : item[titleRef].nameI18nCode || '', titleRef instanceof Array ? item[titleRef[0]][titleRef[1]] : item[titleRef])}
                    key={keyRef instanceof Array ? item[keyRef[0]][keyRef[1]] : item[keyRef]}
                    dataRef={item}
                    class={`${_prefix}-tree-treeNode-set${style}`}
                />
            );
        });
    };

const _renderTree=()=> {
        // medium  large   default
        return (
            props.dataSource && props.dataSource.length > 0 ?
                <div class={`custom-tree-${props.size}`}>
                    <Tree {...props} {...attrs} ref="Tree" showLine={true}>
                        {_renderTreeNode(props.dataSource)}
                    </Tree>
                </div>
                :
                null
        );
    }
</script>
<style lang="less">
</style>
