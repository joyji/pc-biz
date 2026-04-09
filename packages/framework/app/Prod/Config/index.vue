<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import {cache} from "@amix/tools";
import ProductBrief from './ProductBrief';
import { AssistTooltip, Tooltip } from "@amix/components";

let timer = null;
const store = useAppStore();
const props = defineProps(['param'])
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
const DetectorRef = ref(null)
_this.childWindow = {};
_this.LinkedTemplate = {
  code: "custName",
  cb: (text, record, i) => {
    return (
        <a
            onClick={() => clickName(record)}
            className={"enterprise-a"}
            style={{marginRight: 10, color: "#337FFF"}}
        >
          {text}
        </a>
    );
  },
};

const state = reactive({});
onUnmounted(() => {
  clearTimeout(timer);
})

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: "新增",
    type: "primary",
    icon: "Icon-Btn-Add-2",
    permissionCode: 'B301',
    onClick: () => prodAdd() 
    // penProductInfo("ADD")
  }, {
    name: "修改",
    type: "primary",
    selectBind: true,
    permissionCode: 'B302',
    onClick: () => prodUpdate()
  },{
    name: "克隆",
    type: "primary",
    selectBind: true,
    permissionCode: 'B304',
    onClick: () => prodClone()
  },{
    name: "下线",
    type: "primary",
    selectBind: true,
    permissionCode: 'B305',
    onClick: () => prodOffline()
  },{
    name: "删除",
    type: "primary",
    selectBind: true,
    permissionCode: 'B303',
    onClick: deleteLeasehold
  },{
    name: "操作记录",
    type: "secondary",
    selectBind: true,
    permissionCode: 'B307',
    onClick: openProdOperaHistory
  },{
    name: "导出",
    type: "secondary",
    icon: "Icon-Btn-Download-4",
    permissionCode: 'B306',
    onClick: () => exportExcel(true)
  },{
    name: "产品简介",
    type: "secondary",
    selectBind: true,
    permissionCode: 'B308',
    onClick: openProductBrief
  },{
    name: "信审牌照修改",
    type: "primary",
    selectBind: true,
    permissionCode: 'B561',
    onClick: () => prodUpdateR0506()
  }]);
  _this.volist.setColumnTemplate("allowHold", (text, record, i) => {
    return getIcon(record.allowHold);
  });
  _this.volist.setColumnTemplate("allowEdit", (text, record, i) => {
    return getIcon(record.allowEdit);
  });
  _this.volist.setColumnTemplate("allowView", (text, record, i) => {
    return getIcon(record.allowView);
  });
  // 超链接-产品编码
  _this.volist.setColumnTemplate('productCode', (text, record) => {
    return (<a onClick={() => openProductInfo(record['id'],record['workflowTypeOrigin'])}>{text}</a>);
  });
  _this.volist.setColumnTemplate('bizType',(text)=>{
    console.log(text);
    if(text&&text.length>10){
      return <Tooltip title={<span>{text}</span>}><div style={{width:'200px',textOverflow:'ellipsis',overflow:'hidden'}}>{text}</div></Tooltip>
    }else{
      return text
    }
  })
  _this.volist.setColFixed(['productCode','productName'],'left')
  
}

const allowHoldOnChange = (e) => {
  const allowHoldValue = e.target.value;
  _this.volist.setFilterValue({
    allowHold: allowHoldValue
  }, () => {
    _this.volist.doSearch();
  });
}
const allowBusinessOnChange = (e) => {
  const allowBusinessValue = e.target.value;
  _this.volist.setFilterValue({
    allowBusiness: allowBusinessValue
  }, () => {
    _this.volist.doSearch();
  });
}
const businessPropertyOnChage = (value) => {
  _this.volist.setFilterValue({
    businessProperty: value
  }, () => {
    _this.volist.doSearch();
  });
}
const dataReady = (volist) => {
  _this.childWindow = {};
  _this.volist.setColumnTemplate(_this.LinkedTemplate.code, _this.LinkedTemplate.cb);
}
const isBtnDisabled = (rows) => {
  return rows.length < 1;
}
const isBtnCsDisabled = (rows) => {
  if (rows.length !== 1) {
    return true;
  }
  const row = rows[0];
  return row.allowEdit !== "Y";

}

// 金融产品-查看
const openProductInfo = (id, workflowTypeOrigin) => {
  const record = _this.volist.getSelectedRow();
  debugger
  const openTitle = "查看产品";
  let params={...props,...attrs,id:id,preId:props.param.__id, readOnly:true, workflowTypeOrigin:workflowTypeOrigin};
  _this.testInst = _this.$flexTabs.open(openTitle, 'Prod/Config/ProductInfo', params);
}

// 金融产品-新增
const prodAdd = () => {
  //const selectedRow = _this.volist.getSelectedRow();
  //const productId = selectedRow.id;
  let params={};
  _this.$rest.post(`/dataform/invoke/product-productInfo/addOnlineProd`, params,{}).then(value => {
      _this.$flexTabs.open('新增产品', 'Prod/Config/ProdAddOnlineProcessor', {
      ...value,
      preId: props.param.__id,
      //id: productId,
      readOnly:false
    });
  });
};


// 产品简介
const openProductBrief = () => {
  const selectedRow = _this.volist.getSelectedRow();
  const productId = selectedRow.id;
  _this.$openModal(<ProductBrief productId={productId} reading={false}/>, {
    title: '金融产品简介',
    defaultButton: true,
    height: '500px',
    onOk: (modal, component, btn) => {
      component.save((err) => {
        if (!err) {
          modal.close();
          tableRefresh();
        } else {
          btn.setDisabled(false);
        }
      });
    },
    onCancel(a, b) {
    }
  });
}

// 下线提示
// const openOffLineWarning = () => {
//   const selectedRow = _this.volist.getSelectedRow();
//   const productId = selectedRow.id;
//   // 产品状态
//   let productStatus = selectedRow.productStatus;
//   // 金融产品状态校验
//   if (productStatus !== 'ACTIVE') {
//     _this.$Message.error('只有生效状态金融产品才能操作下线');
//     return;
//   }

//   _this.$openModal(<OffLineConfirm productId={productId}/>, {
//     title: '下线提示',
//     defaultButton: true,

//     onOk: (modal, component, btn) => {
//       component.saveOffLineWarning();
//       modal.close();
//       tableRefresh();
//     },
//     onCancel(a, b) {
//     }
//   });
// }

// 操作记录
const openProdOperaHistory = () => {
  const record = _this.volist.getSelectedRow();
  const productId = record.id;
  const productCode = record.productCode;
  const openTitle = '金融产品操作记录';
  let params={...props,...attrs,id:productId,productCode:productCode,preId:props.param.__id};
  _this.testInst = _this.$flexTabs.open(openTitle, 'Prod/Config/ProdOperaHistory', params);
}

const clickName = (row) => {
  const custId = row.custId ? row.custId : null;
  const custName = row.newCustName ? row.newCustName : row.custName ? row.custName : langData.base.app.customer.corporateCustomers;
  const dataSource = row.dataSource ? row.dataSource : null;
  const readonly = row.allowEdit !== "Y";
  // 关闭客户悬浮窗信息
  _this.childWindow[custId] && _this.childWindow[custId].hidePopover();
  _this.$flexTabs.open(langData.base.app.customer.black.customerName.replace("{name}", custName), "Customer/Enterprise/EnterpriseTree", {
    custId,
    custName,
    dataSource,
    custType: row.custType,
    readonly
  });
}
const getIcon = (value) => {
  if (value === "Y") {
    return  <Icon type="Icon-Form-Select-Multiple-Nomal"/>;
  }
  return  <Icon type="Icon-Form-Add-Delete-Nomal"/>;
}
const tableRefresh = () => {
  _this.volist.refresh();
}

// 删除
const deleteLeasehold = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel,
    onOk: () => {
      delAndSaveAndRef();
    }
  });
}
// 删除确认
const delAndSaveAndRef = () => {
  const selectedRows = _this.volist.getSelectedRows();
  // 金融产品状态校验
  if (!(selectedRows[0].productStatus === 'INACTIVE' && selectedRows[0].approvalStatus === 'presubmit')) {
    _this.$Message.warn('只可删除状态为未生效，申请状态为待提交的金融产品数据');
    return;
  } 
  // 删除记录
  _this.volist.deleteRows(selectedRows).then(ret => {
     //_this.$rest.get(`/credit/project/projectBizSum/${state.productItemId}`);
     debugger
     _this.formList.invoke('ProductListHandler',{
        listData:selectedRows
        //accessSuppId:accessSuppId
      }).catch(err => {
        _this.$Message.warn(err.message)
      });
   });
}

// 导出
const exportExcel = (isAll) => {
  let excelName = '金融产品';
  _this.volist.exportExcel(isAll, excelName + '.xlsx');
}
// 克隆
const prodClone = () => {
  //const selectedRow = _this.volist.getSelectedRows();
  //const productId = selectedRow[0].id;
  //openProductInfo("CLONE", productId);

  const selectedRow = _this.volist.getSelectedRow();
  const id = selectedRow.id;
  let params={id};
  _this.$rest.post(`/dataform/invoke/product-productInfo/cloneOnlineProd`, params,{}).then(value => {
      _this.$flexTabs.open('新增产品', 'Prod/Config/ProdAddOnlineProcessor', {
      ...value,
      preId: props.param.__id,
      //id: productId,
      readOnly:false
    });
  });
}

// 金融产品变更
const prodUpdate = () => {  
  const selectedRow = _this.volist.getSelectedRow();
  const productId = selectedRow.id;
  // 记录创建人
  const createdBy = selectedRow.createdBy;

  // 产品状态
  let productStatus = selectedRow.productStatus;
  // 审批状态
  let approvalStatus = selectedRow.approvalStatus;
  // 流程类型
  let workflowType = selectedRow.workflowType;
  // 新增上线（待提交）跳转到待办流程
  if (productStatus == 'INACTIVE' && approvalStatus == 'presubmit' && workflowType == 'ProdOnlineWorkflow') {
    // 当前用户与发起人校验
    if (_this.$cache.getUser().id !== createdBy) {
        _this.$Message.error("产品已发起修改，请查看操作记录");
        return;
    }
    // let params={productId};
    _this.$flexTabs.open('金融产品上线流程审批', 'Prod/Config/ProdAddOnlineProcessor', {
      record: {
        taskId: selectedRow.taskId,
        procInstId: selectedRow.procInstId,
        procDefId: selectedRow.procDefId,
        pageParam: selectedRow.pageParam
      },
      preId: props.param.__id
    });
  } 
  // 变更（待提交）跳转到待办流程
  else if (productStatus == 'ACTIVE' && approvalStatus == 'presubmit' && workflowType == 'ProdUpdateWorkflow') {
    // 当前用户与发起人校验
    if (_this.$cache.getUser().id !== createdBy) {
        _this.$Message.error("产品已发起修改，请查看操作记录");
        return;
    }
    _this.$flexTabs.open('金融产品变更流程审批', 'Prod/Config/ProdUpdateProcessor', {
      record: {
        taskId: selectedRow.taskId,
        procInstId: selectedRow.procInstId,
        procDefId: selectedRow.procDefId,
        pageParam: selectedRow.pageParam
      },
      preId: props.param.__id
    });
  }
  // 变更-发起新的变更流程
  else { 
    // 金融产品状态校验
    if (productStatus !== 'ACTIVE') {
      _this.$Message.warn('生效状态的金融产品才能发起变更');
      return;
    }
    _this.$Modal.confirm({
      title: '确认操作',
      content: '是否发起金融产品变更流程？',
      onOk: () => {
        let params={productId};
        _this.$rest.post(`/dataform/invoke/product-productInfo/updateProd`, params,{}).then(value => {
          //  closeTab();
          _this.$flexTabs.open('金融产品变更流程审批', 'Prod/Config/ProdUpdateProcessor', {
            ...value,
            preId: props.param.__id
          });
        }).catch(err => {
          _this.$Message.warn(err.message)
        });
        // _this.volist.invoke('submitProdUpdate',{
        //   productId
        // }).then(value => {
        //   closeTab();
        //   _this.$flexTabs.open('金融产品变更流程审批', 'Prod/Config/OnLineProcessor', {
        //     ...value,
        //     preId: props.param.__id
        //   });
        // });
      }
    })
  }
};

// 金融产品变更
const prodUpdateR0506 = () => {
  const selectedRow = _this.volist.getSelectedRow();
  const productId = selectedRow.id;
  // 记录创建人
  const createdBy = selectedRow.createdBy;

  // 产品状态
  let productStatus = selectedRow.productStatus;
  // 审批状态
  let approvalStatus = selectedRow.approvalStatus;
  // 流程类型
  let workflowType = selectedRow.workflowType;
  // 新增上线（待提交）跳转到待办流程
  if (productStatus == 'INACTIVE' && approvalStatus == 'presubmit' && workflowType == 'ProdOnlineWorkflow') {
    // 当前用户与发起人校验
    if (_this.$cache.getUser().id !== createdBy) {
      _this.$Message.error("产品已发起修改，请查看操作记录");
      return;
    }
    // let params={productId};
    _this.$flexTabs.open('金融产品上线流程审批', 'Prod/Config/ProdAddOnlineProcessor', {
      record: {
        taskId: selectedRow.taskId,
        procInstId: selectedRow.procInstId,
        procDefId: selectedRow.procDefId,
        pageParam: selectedRow.pageParam
      },
      preId: props.param.__id
    });
  }
  // 变更（待提交）跳转到待办流程
  else if (productStatus == 'ACTIVE' && approvalStatus == 'presubmit' && workflowType == 'ProdUpdateWorkflow') {
    // 当前用户与发起人校验
    if (_this.$cache.getUser().id !== createdBy) {
      _this.$Message.error("产品已发起修改，请查看操作记录");
      return;
    }
    _this.$flexTabs.open('金融产品变更流程审批', 'Prod/Config/ProdUpdateProcessor', {
      record: {
        taskId: selectedRow.taskId,
        procInstId: selectedRow.procInstId,
        procDefId: selectedRow.procDefId,
        pageParam: selectedRow.pageParam
      },
      preId: props.param.__id
    });
  }
  // 变更-发起新的变更流程
  else {
    // 金融产品状态校验
    if (productStatus !== 'ACTIVE') {
      _this.$Message.warn('生效状态的金融产品才能发起变更');
      return;
    }
    _this.$Modal.confirm({
      title: '确认操作',
      content: '是否发起金融产品变更流程？',
      onOk: () => {
        let params={productId};
        _this.$rest.post(`/dataform/invoke/product-productInfo/updateProd`, params,{}).then(value => {
          //  closeTab();
          _this.$flexTabs.open('金融产品变更流程审批', 'Prod/Config/ProdUpdateProcessor', {
            ...value,
            preId: props.param.__id
          });
        }).catch(err => {
          _this.$Message.warn(err.message)
        });
        // _this.volist.invoke('submitProdUpdate',{
        //   productId
        // }).then(value => {
        //   closeTab();
        //   _this.$flexTabs.open('金融产品变更流程审批', 'Prod/Config/OnLineProcessor', {
        //     ...value,
        //     preId: props.param.__id
        //   });
        // });
      }
    })
  }
};

// 金融产品下线
const prodOffline = () => {
  const selectedRow = _this.volist.getSelectedRow();
  const productId = selectedRow.id;
  // 产品状态
  let productStatus = selectedRow.productStatus;
    // 金融产品状态校验
  if (productStatus !== 'ACTIVE') {
    _this.$Message.warn('生效状态的金融产品才能操作下线');
    return;
  }

  _this.$Modal.confirm({
    title: '确认操作',
    content: '是否发起金融产品下线流程？',
    onOk: () => {
      let params={productId};
      _this.$rest.post(`/dataform/invoke/product-productInfo/offlineProd`, params,{}).then(value => {
        //  closeTab();
         _this.$flexTabs.open('金融产品下线流程审批', 'Prod/Config/ProdOfflineProcessor', {
           ...value,
           preId: props.param.__id
         });
       }).catch(err => {
        _this.$Message.warn(err.message)
      });;
    }
  })
};

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}

const render = () => {
  return <div>
    <DataTable
        dataFormId="product-productList"
        formReady={formReady}
        dataReady={dataReady}
        nospaces
        filterNorY={["allowHold", "allowBusiness", "allowEdit", "allowView"]}
        operationFunction={_this.LinkedTemplate}
        autoScroll={true}
        pageSize={20}
        showToolTip={false}
        contextPath={'Prod'}
        //selectionType="multiple"
    />
  </div>;
}

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
