<template>
  <a-tree :fieldNames="state.fieldNames" checkable :tree-data="state.treeData" v-model:expandedKeys="expandedKeys"
    v-model:selectedKeys="selectedKeys" :checkedKeys="checkedKeys" @check="onCheck" />
</template>

<script setup>

import { Message } from '@amix/components';
import { reactive, ref, watch } from 'vue';
const _this = getCurrentInstance().proxy;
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
    default: 'code'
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
  treeData: props.treeData,
  fieldNames:  {
      children: props.childrenKey, title: props.nodeTitle, key: props.nodeKey
    }
})
const selectedKeys = ref(props.selectedValues);
const checkedKeys = ref(props.selectedValues); // 初始时可能为空，或根据需求设置  

const onCheck = (checked, { checkedNodes }) => {
  const arr = [];
  const values = [];
  
  checkedNodes.forEach(item => {
    if (!item.children) {
      arr.push(item[props.nodeKey]); // 如果你不需要 name，可以直接推 key  
      values.push({
        [props.nodeKey]: item[props.nodeKey],
        [props.nodeTitle]: item[props.nodeTitle]
      })
    }
  });
  if(arr.length > 8){
    Message.info("最多选择八条数据！")
    return
  }
  checkedKeys.value = arr; // 更新 checkedKeys 的值  
  state.selectedValues = values;
  props.onCheck && props.onCheck(checked,checkedKeys,state.selectedValues)
};

const getSelectedValues = () => {
  return state.selectedValues;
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