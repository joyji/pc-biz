<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import UserInfo from './UserInfo';
import UserSummary from './UserSummary';

const _this = getCurrentInstance().proxy;

const props = defineProps(["param"]);
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      selectBind: true,
      name: "修改",
      onClick: saveInfo,
    }
  ]);
  volist.setColumnTemplate('name', (text, record, i) => {
    return (<a onClick={() => clickName(record)}>{text}</a>)
  })
  volist.setColumnTemplate('hireTime', (text, record, i) => {
    return (<div className="ro-under-line-false">{text}{text ? <span>个月</span> : ''}</div>)
  })
};

const clickName = (row) => {
  const curId = row.id ? row.id : null
  const curName = row.name ? row.name : langData.base.appframe.system.user
  const gkUsersTabId = row.gkUsersTabId;
  const gkCompanyTabId = row.gkCompanyTabId;
  _this.$flexTabs.open(`${curName}`, 'After/Collection/User/UserRoleList', {
    userId: gkUsersTabId,
    gkUsersTabId,
    gkCompanyTabId
  })
}

const add = () => {
  _this.$openModal(<UserSummary gkCompanyTabId={props.param.id} collCompId={props.param.collCompId} />, {
    defaultButton: true,
    title: "新增催收人员信息",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((data) => {
          tableRefresh();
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
  _this.$openModal(<UserInfo id={selectedRow.id} gkCompanyTabId={props.param.id} collCompId={props.param.collCompId} />, {
    defaultButton: true,
    title: "催收人员信息详情",
    refresh: tableRefresh,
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
          _this.$Message.error(e.message);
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
      <DataTable dataFormId="collection-CollUserList"
        formReady={formReady}
        contextPath="after"
        params={{ id: props.param.id, }}
      />
    </div>
  );
};
</script>
