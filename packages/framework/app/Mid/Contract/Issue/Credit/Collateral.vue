<template>
  <component :is="_rendercollateral"></component>
</template>

<script lang="jsx" setup>
import CollateralSingle from "./CollateralSingle.vue";
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(["param", "reading",'isChange','compareL','compareR','compareId','showDiff','isCompare','originalContractApplyId','contractApplyId','ready']);
insThis.projManageId = props.param.projManageId || props.projManageId;
insThis.contractApplyId = props.param.contractApplyId || props.contractApplyId;
const state = reactive({
  readOnly: props.reading,
});

insThis.fileNameFunction = {
  code: "fileName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickFileName(record)}>{text}</a>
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


const formReady = (voList) => {
  insThis.voList = voList;
  // #IPIN 抵押物列表在项目审批通过之后，合同出具、合同变更等不可再进行修改
  /* if (!state.readOnly) {
     insThis.voList.addButton([
       {
         name: "新增",
         type: "primary",
         icon: "Icon-Btn-Add-2",
         onClick: addColl,
       },
       {
         name: "修改",
         type: "secondary",
         selectBind: true,
         onClick: modifyColl,
       },
       {
         name: "删除",
         type: "secondary",
         selectBind: (rows) => isBtnDisabled(rows),
         onClick: deletecollateral,
       },
     ]);
   }*/
  insThis.voList.setColumnTemplate(insThis.fileNameFunction.code, insThis.fileNameFunction.cb);
};

const clickFileName = (row) => {
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config');
}

const addColl = () => {
  _this.$openModal(
    <CollateralSingle param={{ collId: null, contractApplyId: insThis.contractApplyId }} />,
    {
      title: "新增抵质押物",
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.saveCollateralSingle((errors, values) => {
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

const modifyColl = () => {
  const rows = insThis.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  const row = rows[0]
  _this.$openModal(<CollateralSingle param={{ collId: row.id }} />, {
    title: "修改抵质押物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCollateralSingle((errors, values) => {
        if (!errors) {
          modal.close();
          tableRefresh();
        }
      });
    },
    refresh: tableRefresh,
  });
};

const choseOne = (rows) => {
  return rows.length != 1;
};

const isBtnDisabled = (rows) => {
  return rows.length < 1;
};

const dataReady = (voList) => {
  props.ready&&props.ready()
  if(props.showDiff) {
    insThis.voList.getData().forEach(record => {
      if (record.operateType === 'add'){
        insThis.voList.setRowClass(record.contractRelaId, 'ro-table-diff-add')
      }
      if (record.operateType === 'delete')
      insThis.voList.setRowClass(record.contractRelaId, 'ro-table-diff-delete')

    })
  }
};

const deletecollateral = () => {
  const selectedRows = insThis.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows);
    },
    onCancel() {},
  });
};

const tableRefresh = () => {
  insThis.voList.refresh();
};

const _rendercollateral = () => {
  return (
    <DataTable
      noCard
      dataFormId="contractissue-CollateralInfo"
      formReady={formReady}
      contextPath="mid"
      dataReady={dataReady}
      selectionType="multiple"
      params={{
        contractApplyId: props.contractApplyId ? props.contractApplyId : props.param.contractApplyId,
        originalContractApplyId: props.originalContractApplyId,
        isChange: props.isChange
      }}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
      majorKey="contractRelaId"
      enableTotal
      pageSize={props.isCompare ? 0:10}
    />
  );
};
</script>
<style lang="less"></style>
