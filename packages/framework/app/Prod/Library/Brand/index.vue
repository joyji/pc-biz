<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, Message,Popover,TreeSelect} from "@amix/components";
 

// let _this  = getCurrentInstance().proxy;
const _this = getCurrentInstance().proxy;
const props = defineProps(['param']);
const state = reactive({
  equipmentTypeItems:[],
  loading:true
})

onMounted(()=>{
  _this.$rest.get('/brand/equipmentType/tree/level').then(data=>{
    state.equipmentTypeItems = data;
    state.loading =false;
  })
})

_this.LinkedTemplate = {
  code: "brandCode",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickBrandCode(record)}>{text}</a>
    )
  }
}

 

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



const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([
    {
      name: "新增",
      type: "primary",
      permissionCode: "B406",
      onClick: addBrandInfo,
    },
    {
      name: "修改",
      type: "primary",
      permissionCode: "B407",
      onClick: editBrandInfo,
    },
    {
      name: "删除",
      type: "primary",
      permissionCode: "B408",
      onClick: delBrandInfo,
      selectBind: true,
    },
    {
      name: "品牌关联",
      type: "primary",
      permissionCode: "B410",
      onClick: relatedBrand,
    },
    {
      name: "导出",
      type: "secondary",
      permissionCode: "B411",
      onClick: exportData,
    },
    {
      name: "操作记录",
      type: "secondary",
      permissionCode: "B412",
      onClick: optRecord,
    },
  ]);
  voList.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);

  _this.voList.setColumnTemplate('equipmentType', (text, record) => {     
    let result = getNameByCodes(record.equipmentType);
    return <AutoTooltip title={result}><div class='pnlEquipmentType'>{result}</div></AutoTooltip> ;
  });
  voList.setColFixed(['brandCode','brandName'],'left')
};

const clickBrandCode = (row) => {
  _this.$flexTabs.open("品牌详情", "Prod/Library/Brand/BrandDetail", {
    brandId: row.brandId
  })
}

const dataReady = (voList) => {
  _this.voList = voList; 
};

const addBrandInfo = () => {
  _this.voList.invoke('addBrandInfo').then(value => {
    tableRefresh().then(r=>{
      _this.$flexTabs.open("新增品牌", "Prod/Library/Brand/BrandInfo", {
      brandId: value,
      optionType: 'Add',
      preId:props.param.__id
    });
    })
    
  })

};


const editBrandInfo = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  if (selected.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  const approvalStatus = selected[0].approvalStatus;
  const brandStatus = selected[0].brandStatus;
  const flowName = selected[0].flowName;
  if (brandStatus === 'Ineffective') {
    if (selected[0].createdBy !== _this.$cache.getUser()?.id) {
      _this.$Message.error('只有创建人可修改');
      return;
    }
    _this.$flexTabs.open("新增品牌", "Prod/Library/Brand/BrandInfo", {
      brandId: selected[0].brandId,
      optionType: "Add",
      preId: props.param__id
    });
  } else if ((brandStatus === 'Effective' && flowName === 'Rating' && approvalStatus === 'finished')
      || (brandStatus === 'Effective' && flowName === 'Change' && (approvalStatus === 'finished' || approvalStatus === 'abolished' || approvalStatus === 'reject'))) {
    _this.voList.invoke('apply', {
      ...selected[0]
    }).then((res) => {
      _this.$flexTabs.open("品牌变更", "Prod/Library/Brand/Progress/BrandRatingChangeProcessor", {
        record: {
          brandId: res.brandId,
          taskId: res.taskId,
          procInstId: res.procInstId,
          procId: res.procId,
          taskDefKey: res.taskDefKey,
          brandCode: res.brandCode
        },
        preId: props.param.__id
      });
    }).catch(e => {
      _this.$Message.error('发起品牌变更发生错误')
    });
  } else if (flowName && (approvalStatus === 'presubmit' || approvalStatus === 'approving' || approvalStatus === 'backtrack')) {
    _this.$Message.error('品牌评级或变更中，不可发起修改');
  }else if (brandStatus === 'Effective') {
    _this.$flexTabs.open("修改品牌", "Prod/Library/Brand/BrandInfo", {
      brandId: selected[0].brandId,
      modifyFlag: '1',
      optionType: "Modify",
      preId: props.param.__id
    });
  }
}


const delBrandInfo = () => {
  const selected = _this.voList.getSelectedRow();
  if (selected.brandStatus === 'Ineffective'){
    _this.$Modal.confirm({
      title: '确认删除',
      content: '请确认是否删除该记录?',
      onOk: () => {
        _this.voList.deleteRow(selected).then(() => {
          tableRefresh();
        });
      },
      onCancel: () => {
      }
    })
  }else {
    _this.$Message.error('只可删除待提交的未生效数据');
  }
};

const relatedBrand = () => {
  _this.$flexTabs.open("品牌关联", "Prod/Library/Brand/BrandGroupList");
};

const exportData = () => {
  let selectedRows = _this.voList.getSelectedRows();
  _this.voList.exportExcel(true, "品牌清单.xlsx",selectedRows);
};
const optRecord = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  if (selected.length>1) {
    _this.$Message.warn('请选择一条数据！');
    return;
  }
  _this.$flexTabs.open("品牌操作记录", "Prod/Library/Brand/BrandOpsHis", {
    brandId: selected[0].brandId,
  });
};


const tableRefresh = () => {
  return _this.voList.refresh();
}


const render = () => {
  if(state.loading){
    return null;
  }
  return (
    <DataTable
      dataFormId="brand-BrandList"
      formReady={formReady}
      dataReady={dataReady}
      pageSize={20}
      autoScroll={true}
      enableTotal
      // selectionType="multiple"
      contextPath={'Prod'}
      hiddenTooltipColumns={['equipmentType']}
    />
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
