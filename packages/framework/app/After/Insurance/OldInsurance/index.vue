<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {Button} from '@amix/components';

const {formatDate} = utils;
import {cache, utils} from '@amix/tools'
import OldInsuranceImportLog from "./OldInsuranceImportLog.vue";
import OldInsuranceContractLogList from "./OldInsuranceContractLogList.vue";
let _this = getCurrentInstance().proxy
let insThis = {}

const state = reactive({
  adSearchTerm : { invalid: { value: "N", __opt: "Equal" } }
});
const formReady = (voList) => {
  insThis.voList = voList

  insThis.voList.addButton([
    {
      type: 'primary',
      name: '导出',
      permissionCode: 'D321',
      onClick: () => handleExport(),
    },

    {
      type: 'primary',
      name: '导入',
      permissionCode: 'D322',
      onClick: () => newAdd()
    },

    {
      type: 'primary',
      name: '查看导入记录',
      permissionCode: 'D323',
      onClick: () => importHistoryLog()
    },

    {
      type: 'primary',
      name: '废弃',
      permissionCode: 'D324',
      onClick: () => deleteItem()
    }
  ]);

  insThis.voList.setColumnWidth(['insurancePremiumRate'],'140px');

  insThis.voList.setColumnTemplate("operation", (text, record, i) => {

      return (
          <div>
            <a onClick={() => handleShowRecord(record)}>查看导入记录</a>
          </div>
      );


  });
};


const handleShowRecord = (record) => {


  _this.$openModal(<OldInsuranceContractLogList/>, {
    id: record.id,
    title: '导入记录'
  });
}

const importHistoryLog = () => {

  _this.$openModal(<OldInsuranceImportLog/>, {
    title: '导入记录'
  });
}
const dataReady = (voList) => {
  insThis.voList = voList
};


const deleteItem = () => {

  const row = insThis.voList.getSelectedRow();

  if (!row) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }

  _this.$Modal.confirm({
    title: "废弃确认",
    content: "是否确定废弃该条数据？",
    onOk: () => {
      insThis.voList.invoke("deleteData", {data: row}).then((res) => {
        _this.$Message.info("废弃成功");
        insThis.voList.refresh();
      }).catch((error) => {
        _this.$Message.error(error.message);

      });
    },
    onCancel() {
    }
  });

}
const newAdd = () => {

  insThis.voList.refresh().then(() => {
    insThis.voList.invoke("checkPreSubmit", {}).then((data) => {
      if (data) {
        openEditView(data);
      } else {
        insThis.voList.invoke("startWorkFLow", {}).then((data) => {
          if (data && data.taskId) {
            _this.$flexTabs.open(
                "存量旧保险流程详情",
                "After/Insurance/OldInsurance/OldInsuranceApplyProcessor",
                {
                  // _tabLeaveConfirm: true,
                  record: {
                    taskId: data.taskId,
                  },
                }
            );
            insThis.voList.refresh();
          }
        });
      }
    });
  });
}

const openEditView = (row) => {
  insThis.voList
      .invoke("getTaskId", {id: row.id})
      .then((data) => {
        if (data && data.taskId) {
          _this.$flexTabs.open(
              "存量旧保险流程详情",
              "After/Insurance/OldInsurance/OldInsuranceApplyProcessor",
              {
                // _tabLeaveConfirm: true,
                record: {
                  taskId: data.taskId,
                },
              }
          );
        }
      })
      .catch((error) => {
        _this.$Message.error(error.message);
      });

}


const handleExport = () => {
  // const dateStr = formatDate(new Date(), 'yyyy-MM-dd');
  // insThis.voList.exportExcel(true, '存量旧保险台账' + dateStr);

  insThis.voList.exportExcel(true, '存量旧保险台账' + _this.$dayjs(new Date()).format('YYYYMMDD') + '.xlsx',undefined, undefined,undefined,'OldInsuranceExcelHandler');

};

const render = () => {
  return (
      <div>
        <DataTable
            dataFormId="insurance-OldInsuranceList"
            formReady={formReady}
            dataReady={dataReady}
            contextPath="after"
            adSearchTerm={state.adSearchTerm}
            autoScroll={true}
            openAdSearch={true}
            pageSize={20}
        />
      </div>

  )
}
</script>

<style lang="less">

</style>
