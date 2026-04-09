<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import {DataTable, Fieldset} from "@amix/components";
import AddBrandEquipPicker from './AddBrandEquipPicker.vue'


let _this  = getCurrentInstance().proxy;
const props = defineProps({
  ratingRecordId: String,
  ratingId: String,
  brandRatingTableRefresh: Function,
  readOnly:Boolean
})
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

const formReady = async (voList) => {
  _this.voList = voList;
  if (!props.readOnly){
    voList.addButton([
      {
        name: '编辑',
        type: "primary",
        selectBind: true,
        onClick: editBrandInfo
      },
      {
        name: "删除",
        type: "primary",
        onClick: delBrandInfo,
        selectBind: true,
      },{
        name: "添加品牌",
        onClick: addBrandInfo,
      }
    ]);
    voList.setColumnTemplate('operation', (text, record,index) => {
   return voList.mergeColumns(()=><div><a onClick={() => addBrandRow(record)}>添加一行</a></div>,'operation','brandName')(text,record,index)

    });
  }
  voList.setColumnTemplate('equipmentType', (text, record) => {
    let result = getNameByCodes(record.equipmentType);
    return <AutoTooltip title={result}><div class='pnlEquipmentType'>{result}</div></AutoTooltip> ;
    // return  <TreeSelect
    //     options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
    //     nodeTitle={"name"}
    //     reading={true}
    //     disabled={true}
    //     nodeKey={"code"}
    //     value={record.equipmentType?.split(',') || []}
    //     item={{
    //       elementUIHint: {
    //         htmlStyle: JSON.stringify({width: '400px'}),
    //       },
    //     }}
    //     multiple={true}
    //     treeCheckable={false}
    //     treeDefaultExpandAll={true}
    //     // showCheckedStrategy={'SHOW_PARENT'}
    //     maxTagCount={3}
    // ></TreeSelect>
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

const addBrandRow = (record) => {
  _this.voList.invoke('addBrandEquipRating',record).then(data => {
    tableRefresh();
    props.brandRatingTableRefresh();
  })
}

const addBrandInfo = () => {
  _this.$openModal(<AddBrandEquipPicker {...props}/>, {
    defaultButton: true,
    title: '添加品牌',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh()
          props.brandRatingTableRefresh();
          // eslint-disable-next-line no-debugger
        } else {
          btn.setLoading(false)
        }
      })
    }
  })
};

const editBrandInfo = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length === 0) {
    _this.$Message.error("请至少选中一条记录");
    return;
  }
  if (selectedRows.length > 1) {
    _this.$Message.error("只能选择修改一条记录");
    return;
  }
  _this.$openModal(<AddBrandEquipPicker {...props} equipRatingRecordId = {selectedRows[0].equipRatingRecordId} readOnly = {true}/>, {
    defaultButton: true,
    title: '修改品牌评级',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh()
          props.brandRatingTableRefresh();
          // eslint-disable-next-line no-debugger
        } else {
          btn.setLoading(false)
        }
      })

    }
  })
};


const delBrandInfo = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length === 0) {
    _this.$Message.error("请至少选中一条记录");
    return;
  }
  const data = _this.voList.getData();
  _this.$Modal.confirm({
    title: '确认删除',
    content: '请确认是否移除记录?',
    onOk: () => {
      // 选择项中如包含默认生成品牌设备评级记录则不允许删除
      if (selecteds.length === data.length){
        const defaultBrandEquipRating = selecteds.filter(item => item.ratingType === 'Primary')
        if (defaultBrandEquipRating.length !==0){
          _this.$Message.error("至少需保留一条品牌数据");
          return;
        }
      }
      _this.voList.invoke('deleteRows',{datas:selecteds}).then(val=> {
        if (val === '1'){
          _this.$Message.error('默认评级记录不可删除');
        }

        tableRefresh(undefined,0);
        props.brandRatingTableRefresh();
      });
    },
    onCancel: () => {
    }
  })
};


const tableRefresh = (param,index) => {
  _this.voList.refresh(param,index);
}


const render = () => {
  if(state.loading){
    return null;
  }
  return (
      <Fieldset legend="品牌设备评级" tips={"同一品牌可按设备分类区分不同的品牌设备评级"}>
        <DataTable
          dataFormId="brand-BrandEquipRatingRecordList"
          formReady={formReady}
          selectionType={'multiple'}
          reading={true}
          contextPath={'Prod'}
          params={{ratingRecordId: props.ratingRecordId}}
        />
      </Fieldset>
  );
};

defineExpose({
  tableRefresh
})
</script>

<style lang="less">
.pnlEquipmentType{
  width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
