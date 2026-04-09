<template>
  <component :is="_renderGuarenteeInformationInfo"></component>
</template>

<script lang="jsx" setup>
import { DataTable } from "@amix/components";
import GuarenteeSingle from "./GuarenteeSingle.vue";
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(["param", "reading","getSubRegionComponent","simpleTable",'isChange','compareL','compareR','compareId','showDiff','isCompare','originalContractApplyId','contractApplyId','ready']);
insThis.projManageId = props.param.projManageId || props.projManageId;
insThis.roId = props.id;
const state = reactive({
  readOnly: props.reading,
});
insThis.guarantorNameFunction = {
  code: "guarantorName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickGuarantorName(record)}>{text}</a>
    )
  }
}

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const addGuar = () => {
  _this.$openModal(
    <GuarenteeSingle param={{ guarId: null, projManageId: insThis.projManageId }} />,
    {
      title: "新增担保信息",
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.saveGuarenteeSingle((errors, values) => {
          if (!errors) {
            modal.close();
          }
          tableRefresh();
        });
      },
      refresh: tableRefresh,
    }
  );
};
const tableRefresh = () => {
  insThis.voList.refresh();
};

const clickGuarantorName = (record) => {
  _this.$rest.get('/contractIssue/getCustTypeByCustId', {custId:record.guarantorId},undefined,"mid").then((res) => {
    if (res.data == 'CUST_INFO_PERSON') {
      _this.$flexTabs.open('客户详情','Cust/CustomerMana/Individual/IndividualInfo',{
        id :record.guarantorId,
        readOnly:true
      })
    } else if(res.data == 'CUST_INFO_COMPANY') {
      _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
        id :record.guarantorId,
        readOnly:true
      })
    }
  })
}

const dataReady = (voList) => {
  insThis.voList = voList;
  props.ready&&props.ready()
};
const modifyGuar = () => {
  const rows = insThis.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  const row = rows[0]
  _this.$openModal(<GuarenteeSingle param={{ guarId: row.id,custType: row.custType }} />, {
    title: "修改担保信息",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveGuarenteeSingle((errors, values) => {
        if (!errors) {
          modal.close();
          props.getSubRegionComponent&&props.getSubRegionComponent('businessInfo')&&props.getSubRegionComponent('businessInfo').refreshOriginalSalesContractInfo&&props.getSubRegionComponent('businessInfo').refreshOriginalSalesContractInfo()
          tableRefresh();
        }
      });
    },
    refresh: tableRefresh,
  });
};

const deleteGuar = () => {
  const rows = insThis.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: "将要删除担保信息",
    content: "确认删除吗",
    onOk: () => {
      insThis.voList.deleteRows(rows).then((res) => {
        if (!res) {
          _this.$Message.error("删除失败");
        }
      });
    },
  });
};

const formReady = (voList) => {
  insThis.voList = voList;
  if (!state.readOnly
      || ["ContractSignFlow_01","ContractSignFlow_03","ContractSignFlow_03-1","ContractSignFlow_06",
      "ContractSignFlow_06-1","ContractSignFlow_08","ContractSignFlow_08-1","ContractSignFlow_09"
      ,"ContractIssueFlow_05-1","ContractChangeFlow_05-1"].contains(props.param.taskDefKey)
      && !props.param.finishTime && (props.param.assignee === _this.$cache.getUser().id || props.param.owner === _this.$cache.getUser().id)
  ) {
    insThis.voList.addButton([
      // {
      //   name: "新增",
      //   type: "primary",
      //   icon: "Icon-Btn-Add-2",
      //   onClick: addGuar,
      // },
      {
        name: "修改",
        type: "secondary",
        selectBind: true,
        onClick: modifyGuar,
      },
      // {
      //   name: "删除",
      //   type: "secondary",
      //   selectBind: (rows) => isBtnDisabled(rows),
      //   onClick: deleteGuar,
      // },
    ]);
  }
  if(!props.isCompare){
    insThis.voList.setColumnTemplate(insThis.guarantorNameFunction.code, insThis.guarantorNameFunction.cb);
  }

};

const choseOne = (rows) => {
  return rows.length != 1;
};

const isBtnDisabled = (rows) => {
  return rows.length < 1;
};

const saveGuarenteeInformationInfo = (cb) => {
  insThis.voList.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed);
    } else {
      cb(err, values);
      insThis.refresh();
    }
  });
};

const _renderGuarenteeInformationInfo = () => {
  return (
    <DataTable
      dataFormId="contractissue-GuarenteeInformation"
      noCard
      params={{
        contractApplyId: props.contractApplyId ? props.contractApplyId : props.param.contractApplyId,
        originalContractApplyId: props.originalContractApplyId,
        isChange: props.isChange
      }}
      dataReady={dataReady}
      contextPath="mid"
      formReady={formReady}
      reading={state.readOnly}
      simpleTable={props.simpleTable}
      selectionType="multiple"
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      majorKey="contractRelaId"
      pageSize={props.isCompare ? 0:300}
      enableTotal
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveGuarenteeInformationInfo,
});
</script>
<style lang="less"></style>
