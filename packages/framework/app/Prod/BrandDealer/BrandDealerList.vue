<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, Message } from "@amix/components";
import env from "@/../app/Prod/env";

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  param:Object
});
const state = reactive({});

onMounted(() => {});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate("supplierAccessCode", (text, record, i) => {
    return (<a
        onClick={() =>
            _this.$flexTabs.open("供应商准入详情", "Cust/Supplier/Access/SupplierAccessDetail", {
              suppAccessId: record.suppAccessId,
              readOnly: true
            })
        }
    >
      {text}
    </a>)
  });
  voList.addButton([
    {
      name: "新增授权",
      type: "primary",
      permissionCode: "B413",
      onClick: editAuthorization,
      selectBind: () => {
        if (_this.voList.getSelectedRows().length > 0) {
          // 若审批状态=审批中，按钮置灰
          // 选择多条数据，按钮置灰
          return _this.voList.getSelectedRows()[0].approvalStatus === 'approving';
        }
      },
    },
    {
      name: "废弃授权",
      type: "primary",
      permissionCode: "B414",
      onClick: abandonAuthorization,
      // selectBind: () => {
      //   // 风险策略岗选择一条或多条数据，点击该按钮，校验授权状态=已生效且不在流程中
      //   // 可选择一条或者多条数据
      //   return _this.voList.getSelectedRows().length !== 1;
      // },
      // 若满足条件，展示二次确认弹框页面 “请确认是否废弃”
    },
    {
      name: "导出",
      permissionCode: "B415",
      onClick: exportData,
    },
    {
      name: "授权记录",
      permissionCode: "B416",
      onClick: AuthorizationRecord,
      selectBind: true,
      // selectBind: () => {
      //   return _this.voList.getSelectedRows().length !== 1;
      // },
    },
  ]);
  voList.setColumnTemplate("brandCode", (text, record, i) => {
    return (
      <a
        onClick={() =>
          _this.$flexTabs.open("品牌详情", "Prod/Brand/Detail", {
            equipId: record?.id,
            readOnly: true,
          })
        }
      >
        {text}
      </a>
    );
  });
  _this.voList.setColumnTemplate("fileName", (text, record, i) => {
    let fileList = undefined
    if(record.fileName&&record.fileName.value){
      fileList = JSON.parse(record.fileName.value)
      return (<div>
            {fileList.map(item=>{
              return <div>
                <a onClick={() => lastBaseFileOpen(item)}>{item.auth_cert_name}</a>
              </div>
            })}

          </div>
      )
    }else{
      return  <div></div>
    }
  });
  _this.voList.setColFixed(['brandName','supplierName'],'left')

};
const lastBaseFileOpen =(record) =>{
  _this.$previewDocument({fileId:record.auth_cert_url,fileName:record.auth_cert_name})
}
const showFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
};
const dataReady = (voList) => {
  _this.voList = voList;
  const data = _this.voList.getData();
  data.forEach(item => {
    if (item.flag === '1'&& item.authStatus!=='3'&& item.authStatus!=='4' && item.authStatus!=='5'&& item.grantDueDate!=null){
      _this.voList.setRowStyle(item.brandDealerId,{background:'#FFF7E8'})
    }else {
      _this.voList.setRowStyle(item.brandDealerId,null)
    }
  });
};
const editAuthorization = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length > 1) {
    Message.warn("只能选择一项数据");
    return;
  }

  _this.voList.invoke("startProgress", { 
    brandId: "-1",
    brandCode: "-1",
    }).then((res) => {
      _this.$flexTabs.open("品牌经销商", "Prod/BrandDealer/Detail/Processor/BrandDealerApplyProcessor", {
        record: {
          taskId: res.taskId,
          procId:res.procId,
          recordId:res.recordId,
        },
        preId:props.param.__id
      });
    });
};
const abandonAuthorization = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length<1){
    _this.$Message.info("请至少选择一条数据");
    return;
  }

  let count=0
  selected.forEach(item=>{
    if(item.authStatus==='2'&& item.approveStatus!=='approving'){
      count++;
    }
  })
  if (count===selected.length){
    const ids=selected.map((item)=>{
      return item.brandDealerId
    })
    _this.$Modal.confirm({
      title: "删除废弃",
      content: "请确认是否废弃",
      onOk: () => {
        _this.voList.invoke("abandonAuthorization", {
          idList:ids,
        }).then((res) => {
          _this.$Message.success('废弃授权成功！');
          _this.voList.refresh();
        });
      }
    });
  }else {
    _this.$Message.info("只可废弃授权状态为已生效且不在流程中的数据！");
  }
};
const AuthorizationRecord = () => {
  const selected = _this.voList.getSelectedRows();
  if(selected.length!==1){
    _this.$Message.warn("请选择一条数据")
    return
  }
  _this.$flexTabs.open("品牌经销商操作记录", "Prod/BrandDealer/BrandDealerOpsHis", {
    brandCode: selected[0].brandCode,
    supplierCode: selected[0].supplierCode,
    approvalFlow: selected[0].approvalFlow
  });
};
const exportData = () => {
  _this.voList.exportExcel(true, "品牌经销商清单.xlsx");
};
const render = () => {
  return (
    <DataTable
      dataFormId="branddealer-List"
      formReady={formReady}
      dataReady={dataReady}
      majorKey="brandDealerId"
      pageSize={20}
      autoScroll={true}
      context={env.context}
      contextPath={'Prod'}
    />
  );
};
</script>

<style lang="less"></style>
