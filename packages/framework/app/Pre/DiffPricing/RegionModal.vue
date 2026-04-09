<template>
  <a-tree :fieldNames="state.fieldNames" checkable :tree-data="state.treeData" v-model:expandedKeys="expandedKeys"
    v-model:selectedKeys="selectedKeys" :checkedKeys="checkedKeys" @check="onCheck" />
</template>

<script setup>
import { reactive, ref, watch } from 'vue';
const expandedKeys = ref([]);
const props = defineProps({
  selectedValues: {
    type: Array,
    default: []
  },
  nodeTitle: {
    type: String,
    default: 'name'
  },
  //子节点属性名
  childrenKey: {
    type: String,
    default: 'children'
  },
  //树节点key
  nodeKey: {
    type: String,
    default: 'id'
  },
  treeData: {
    type: Array,
    default: []
  },
  onCheck:{
    type:Function
  }
})
const state = reactive({
  selectedValues: props.selectedValues,
  param: props.selectedValues,
  treeData: props.treeData,
  fieldNames:  {
      children: props.childrenKey, title: props.nodeTitle, key: props.nodeKey
    }
})
const selectedKeys = ref([]);
const checkedKeys = ref(props.selectedValues.map(item => item[props.nodeKey])); // 初始时可能为空，或根据需求设置  


const onCheck = (checked, { checkedNodes }) => {
  let arr = [];
  const values = [];
  let param = [];

  checkedNodes.forEach(item => {

      arr.push(item[props.nodeKey]); // 如果你不需要 name，可以直接推 key  
      values.push({
        ...item
      })
      // const res =  getSameCodeNode(item);
      // arr.push(...res.arr);
      // values.push(...res.values);
  });
  param = values;
  const  orgId = arr.filter(item =>item.indexOf('-') === -1);

  for (let i = param.length - 1; i >= 0; i--) {
    for (let j = 0; j < orgId.length; j++) {
      if (param[i][props.nodeKey].includes(orgId[j]) && param[i][props.nodeKey].includes('-')) {
        param.splice(i, 1);
        break;
      }
    }
  }

  checkedKeys.value = arr; // 更新 checkedKeys 的值  
  state.selectedValues = param;
  state.param = param;
  props.onCheck && props.onCheck(checked,checkedKeys,state.selectedValues)
};

// const getSameCodeNode = (item) => {
//   const arr = [];
//   const values = [];
//   state.treeData.forEach(node => {
//       getSameChildNode(item,node,arr,values)
//    }
//   );
//   return {arr:arr,values:values}
// }

// const getSameChildNode = (item,node,arr,values) =>{
//   const currValue = node;
//   const currChild = node.children;
//   if(currValue.code===item.code&&currValue.id!==item.id){
//     arr.push(currValue[props.nodeKey]); // 如果你不需要 name，可以直接推 key  
//     values.push({
//       ...currValue
//     })
//   }
//   if(currChild){
//     currChild.forEach(childNode => {
//       getSameChildNode(item,childNode,arr,values)
//     })
//   }
// }

const treeToList =(tree)=> {
  let list = [];
  for (var i=0;i<tree.length ; i++) {
    traverse(tree[i], list);
  }
  return list;
}

const traverse =(node,list) => {
  list.push(node);
  if (node.children && node.children.length > 0) {
    node.children.forEach(child => traverse(child, list));
  }
}

const getSelectedValues = () => {
  let treeList = treeToList(state.treeData);

  //此时处理节点覆盖问题 即    此处只兼容一个层级，如果业务部门变为多个层级
  for (let j = 0; j < state.treeData.length; j++) {
    let paramIds = state.param.map(x => x.id);
    if (paramIds.includes(state.treeData[j].id)){
      let childrenIds = state.treeData[j].children.map(x => x.id);
      for (let i = 0; i < state.param.length; i++){
        if (childrenIds.includes(state.param[i].id)){
          state.param.splice(i, 1);
        }
      }
    }
  }

  return treeList.filter(itemB => state.param.some(itemA => itemA.id === itemB.id));

}
watch(expandedKeys, () => {
  console.log('expandedKeys', expandedKeys.value);
});
watch(selectedKeys, () => {
  console.log('selectedKeys', selectedKeys.value);
});
watch(checkedKeys, () => {
  console.log('checkedKeys', checkedKeys.value);
});

defineExpose({
  getSelectedValues
})


</script>