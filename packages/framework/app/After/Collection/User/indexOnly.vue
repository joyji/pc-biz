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

  // volist.setColumnTemplate('name', (text, record, i) => {
  //   return (<a onClick={() => clickName(record)}>{text}</a>)
  // })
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
