<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { getPermissions } from "@/lib/permissions";

const _this = getCurrentInstance().proxy;

const props = defineProps([]);
const resetFun = ()=>{
  _this.volist.updateBtn([
    {
      index: 0,
      name: "新增催收记录",
      type: "primary",
      style:{display:'block'},
      permissionCode: "B163",
      onClick: add,
    }])
}
const adSearchFun = (value)=>{
    if(value?.verificationStatus?.value==='Verificationed'){
    _this.volist.updateBtn([
      {
        index: 0,
        name: "新增催收记录",
        type: "primary",
        style:{display:'none'},
        permissionCode: "B163",
        onClick: add,
      }])
    }else{
      _this.volist.updateBtn([
      {
        index: 0,
        name: "新增催收记录",
        type: "primary",
        permissionCode: "B163",
        onClick: add,
      }])
    }
};
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "新增催收记录",
      type: "primary",
      permissionCode: "B163",
      onClick: add,
    },
    {
      name: '导出',
      permissionCode: 'B538',
      icon: 'Icon-Btn-Download-4',
      onClick: exportExcel,
    },
  ]);


  if (getPermissions('L28')) {
    _this.volist.setColumnTemplate("collCount", (text, record, i) => {
      return (
        <div>
          <a onClick={() => openHist(record)}>{text}</a>
        </div>
      )
    })
  }
  // if (getPermissions('B164')) {
  _this.volist.setColumnTemplate("payerName", (text, record, i) => {
    return (
      <div>
        <a onClick={() => openPayerInfo(record)}>{text}</a>
      </div>
    )
  })
  _this.volist.setColFixed(["payerName"], 'left');
  // }

};

const dataReady = () => {
  // 历史跟进次数
  _this.volist.setColumnWidth(['collCount'], '90px');
  // 逾期存量合同数
  _this.volist.setColumnWidth(['contractCount'], '105px');
}

const add = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (selectedRow && selectedRow.isAdd === 'N') {
    _this.$Message.warn("不可操作！");
    return;
  }


  _this.$flexTabs.open(`${selectedRow.payerName}`, 'After/Collection/CaseManage/CaseManageInfo', {
    payer: selectedRow.payer,
    payerName: selectedRow.payerName
  })
};

const openPayerInfo = (record) => {
  _this.$flexTabs.open(`${'逾期明细'}`, 'After/Collection/RepaySubject/index', {
    payer: record.payer,
    payerName: record.payerName
  })
};


const exportExcel = () => {
  _this.volist.exportExcel(true, "催收案件" + '.xlsx');
}

const openHist = (record) => {
  _this.$flexTabs.open(`${'历史催收跟进记录'}`, 'After/Collection/CaseCollection/CasePayerRecordList', {
    payer: record.payer
  })
};
const render = () => {
  return (
    <div>
      <div>
        <DataTable dataFormId="collection-CaseManageList"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          pageSize={20}
          autoScroll={true}
          hiddenTooltipColumns={'last_feedback'}
          adSearchFun={adSearchFun} 
          resetFun={resetFun}
        />
      </div>
    </div>
  );
};
</script>
