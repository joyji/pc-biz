<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import BankAccountInfo from './BankAccountInfo';
import BankAccountSummary from './BankAccountSummary';

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: langData.base.appframe.system.add,
      type: "primary",
      icon: "Icon-Btn-Add-2",
      onClick: add,
    },
    {
      selectBind: true,
      name: "修改",
      onClick: saveInfo,
    },
    {
      selectBind: true,

      name: langData.base.appframe.system.delete,
      onClick: deleteBankAccount,
    },
  ]);
};

const add = () => {
  _this.$openModal(<BankAccountSummary gkCompanyTabId={props.param.id} collCompId={props.param.collCompId} />, {
    defaultButton: true,
    title: "新增银行账户信息",
    width: '480px',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((data) => {
          tableRefresh();
          const { companyRecordRefresh } = props.param
          companyRecordRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => { },
  });
};

const saveInfo = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<BankAccountInfo id={selectedRow.id} />, {
    defaultButton: true,
    title: "银行账户信息详情",
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((res) => {
          tableRefresh();
          const { companyRecordRefresh } = props.param
          companyRecordRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
  });
};
const deleteBankAccount = () => {
  const row = _this.volist.getSelectedRow();
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      _this.volist.deleteRow(row).then((res) => {
        if (!res) {
          _this.$Message.error("删除失败");
        } else {
          const { companyRecordRefresh } = props.param
          companyRecordRefresh();
        }
      });
    },
  });
};

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-BankAccountList"
        formReady={formReady}
        contextPath="after"
        params={{ id: props.param.id }}
      />
    </div>
  );
};
</script>
