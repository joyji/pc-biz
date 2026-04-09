<template>
  <component :is="_renderCompany"></component>
</template>

<script lang="jsx" setup>
import CompanySummary from "./CompanySummary";

const _this = getCurrentInstance().proxy;

const props = defineProps({});
const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      selectBind: true,
      name: "修改",
      permissionCode: "B193",
      onClick: editCompany,
    }
  ]);

};

const dataReady = (voList) => {
  _this.volist = voList;
  _this.volist.setColumnTemplate('leaveCaseRatio', (text, record, i) => {
    return (<div className="ro-under-line-false">{text}{text ? <span>%</span> : ''}</div>)
  })
  _this.volist.setColumnTemplate('collCompName', (text, record, i) => {
    return (<a onClick={() => clickName(record)}>{text}</a>)
  })

}


const clickName = (record) => {
  _this.$flexTabs.open(record.collCompName, "After/Collection/Company/CompanyOnlyInfo", {
    id: record.id,
    collCompId: record.collCompId,
    collCompName: record.collCompName,
    tableRefresh,
  });
};
const editCompany = () => {
  const record = _this.voList.getSelectedRows()[0];
  _this.$flexTabs.open(record.collCompName, "After/Collection/Company/CompanyInfo", {
    id: record.id,
    collCompId: record.collCompId,
    collCompName: record.collCompName,
    tableRefresh,
  });
};
const tableRefresh = () => {
  _this.voList.refresh();
};
const _renderCompany = () => {
  return (
    <DataTable
      dataFormId="collection-CompanyList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
      params={{}}
    />
  );
};
</script>
