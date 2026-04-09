<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import {DataTable, Fieldset} from "@amix/components";

let _this  = getCurrentInstance().proxy;
const props = defineProps([])
const state = reactive({
  equipmentTypeItems:[],
  loading:false
})

onMounted(()=>{
  _this.$rest.get('/brand/equipmentType/tree/level').then(data=>{
    state.equipmentTypeItems = data;
    state.loading =false;
  })
})

const formReady = (voList) => {
  debugger
  _this.voList = voList;
  voList.setColumnTemplate('equipmentType', (text, record) => {
    let result = getNameByCodes(record.equipmentType);
    return <AutoTooltip title={result}><div class='pnlEquipmentType'>{result}</div></AutoTooltip> ;
    // return <div><TreeSelect
    //     options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
    //     nodeTitle={"name"}
    //     nodeKey={"code"}
    //     readOnly={true}
    //     value={text?.split(',') || []}
    //     item={{
    //       elementUIHint: {
    //         htmlStyle: JSON.stringify({width: '300px', height: '32px'}),
    //       },
    //     }}
    //     dictCodeTreeLeafOnly
    //     multiple={true}
    //     treeCheckable={true}
    //     treeDefaultExpandAll={true}
    // ></TreeSelect></div>
  });
};

function getNameByCodes(codes) {
  if(!codes) return "--"
  // 保存结果的对象，以code为键，name为值
  const results = {};
  const resultNames=[];

  // 递归查找函数
  function recursiveSearch(node, parentName = '') {
    // 如果当前节点的code在目标codes中，构建对应的name
    if (codes.includes(node.code)) {
      let currentName = node.name;
      if (parentName) {
        // 拼接父级name + 当前节点的name
        currentName = `${parentName}-${currentName}`;
      }
      results[node.code] = currentName;
      resultNames.push(currentName)
    }

    // 递归遍历子节点
    if (node.children && node.children.length > 0) {
      node.children.forEach(child => {
        // 传递当前节点的name作为父级name
        recursiveSearch(child, node.name);
      });
    }
  }

  // 遍历tree的根节点
  state.equipmentTypeItems.forEach(rootNode => {
    recursiveSearch(rootNode);
  });
  return resultNames.toString();
}

const render = () => {
  if(state.loading){
    return null;
  }
  return (
      <Fieldset legend="请选择品牌">
        <DataTable
          dataFormId="brand-SelectBrandList"
          formReady={formReady}
          contextPath={'Prod'}
        />
      </Fieldset>
  );
};
</script>

<style lang="less">
.pnlEquipmentType{
  width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
