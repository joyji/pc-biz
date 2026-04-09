<template>
  <component :is="_renderCompany"></component>
</template>

<script lang="jsx" setup>
import ConmpanyOnlyBasicInfo from "./ConmpanyOnlyBasicInfo";
import indexList from "../InvoiceList/indexOnly";
import BankAccount from "../BankAccount/indexOnly";
import Department from "../Department/indexOnly";
import User from "../User/indexOnly";
import CompanyRecord from "../CompanyRecord/index";

const _this = getCurrentInstance().proxy;

const props = defineProps(["collCompId", "id", "collCompName"]);
const companyRecordRefresh = () => {
  _this.companyRecord.tableRefresh();
};

_this.roId = props.id;
const _renderCompany = () => {
  const param = {
    id: props.id,
    collCompId: props.collCompId,
    collCompName: props.collCompName,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    companyRecordRefresh,
  };
  return (
    <div>
      <div>
        <Fieldset legend="基本信息">
          <ConmpanyOnlyBasicInfo
            param={param}
          />
        </Fieldset>
      </div>
      <div>
        <Fieldset legend="开票信息">
          <indexList
            param={param}
          />
        </Fieldset>
      </div>
      <div>
        <Fieldset legend="银行账户信息">
          <BankAccount
            param={param}
          />
        </Fieldset>
      </div>
      <div>
        <Fieldset legend="部门信息">
          <Department
            param={param}
          />
        </Fieldset>
      </div>
      <div>
        <Fieldset legend="催收人员信息">
          <User
            param={param}
          />
        </Fieldset>

        <Fieldset legend="历史记录" >
          <CompanyRecord ref={instance => _this.companyRecord = instance}
            id={props.id}
          />
        </Fieldset>
      </div>
    </div>
  );
};
defineExpose({
});
</script>
