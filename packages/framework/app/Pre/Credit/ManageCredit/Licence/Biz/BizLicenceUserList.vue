<template>
  <component :is='_renderBizLicenceUserList'></component>
</template>

<script lang="jsx" setup>

import BizLicenceUserSingle from './BizLicenceUserSingle.vue';
import LicenceUserHist from '../History/LicenceUserHist.vue';
let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      name: '新增',
      type: 'primary',
      permissionCode: 'B382',
      icon: 'Icon-Btn-Add-2',
      onClick: addBizLicenceUser
    }, {
      name: '修改',
      type: 'primary',
      permissionCode: 'B383',
      selectBindTip: '请选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyBizLicenceUser
    }, {
      name: '删除',
      type: 'primary',
      permissionCode: 'B384',
      selectBindTip: '请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteBizLicenceUserList
    }, {
      name: '停牌',
      type: 'primary',
      permissionCode: 'B385',
      selectBindTip: '请选择一条正常状态的数据',
      selectBind: rows => chooseStop(rows),
      onClick: stopLicence
    }, {
      name: '复牌',
      type: 'primary',
      permissionCode: 'B386',
      selectBindTip: '请选择一条停牌状态的数据',
      selectBind: rows => chooseRestart(rows),
      onClick: restartLicence
    }, {
      name: '操作记录',
      permissionCode: 'B387',
      type: 'secondary',
      onClick: showHist
    }]);
}

const showHist = () => {
  _this.$openModal(<LicenceUserHist param={{licenceType:'biz'}} />, {
    title:"操作记录",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
    },
    refresh: tableRefresh
  })
}
const chooseStop = (rows) => {
  return (rows.length != 1)||(rows[0].licenceStoped!='0');
}
const chooseRestart = (rows) => {
  return (rows.length != 1)||(rows[0].licenceStoped=='0');
}

const stopLicence = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: '停牌',
    content:'确认进行停牌吗？',
    onOk: () => {
      _this.voList.invoke('stopLicence',{dataList:selectedRows}).then(()=>{
        _this.voList.refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
      });
    },
    onCancel() {

    }
  })
}
const restartLicence = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: '复牌',
    content:'确认进行复牌吗？',
    onOk: () => {
      _this.voList.invoke('restartLicence',{dataList:selectedRows}).then(()=>{
        _this.voList.refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
      });
    },
    onCancel() {

    }
  })
}

const addBizLicenceUser = () => {
  _this.$openModal(<BizLicenceUserSingle param={{licenceUserId:null,licenceType:'biz'}} />, {
    title:"新增业务牌照",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveBizLicenceUserSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
};

const modifyBizLicenceUser = () => {
  const row = _this.voList.getSelectedRow();
  let title=row.licenceName;
  _this.$openModal(<BizLicenceUserSingle param={{licenceUserId:row.id,licenceType:'biz'}} />, { 
    title:<div class='longTitle'>{"修改业务牌照:"+title}</div>,
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveBizLicenceUserSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
};

const dataReady = (voList) => {
};

const choseOne = (rows) => {
  return rows.length != 1;
}
const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const deleteBizLicenceUserList = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确认删除吗?',
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderBizLicenceUserList = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceUserList"
         formReady={formReady}
         dataReady={dataReady}
         contextPath={'pre'}
         pageSize={20}
         selectionType="single"
         autoScroll={true}
         params={{licenceType:'biz'}}
      />
  )
}
</script>
<style lang='less'>
.longTitle{
    text-overflow: ellipsis;
    white-space: nowrap;
    word-break: break-all;
    overflow: hidden;
}
</style>

