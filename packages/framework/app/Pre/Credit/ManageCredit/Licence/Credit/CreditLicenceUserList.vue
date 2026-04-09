<template>
  <component :is='_renderCreditLicenceUserList'></component>
</template>

<script lang="jsx" setup>

import CreditLicenceUserSingle from './CreditLicenceUserSingle.vue';
import LicenceUserHist from '../History/LicenceUserHist.vue';
let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.getColumns()[1].title='信审人员'
  _this.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      permissionCode: 'B394',
      onClick: addCreditLicenceUser
    }, {
      name: '修改',
      type: 'primary',
      permissionCode: 'B395',
      selectBindTip:'请选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyCreditLicenceUser
    },{
      name: '删除',
      type: 'primary',
      selectBindTip:'请选择一条数据',
      permissionCode: 'B396',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteCreditLicenceUserList
    },
    {
      name: '停牌',
      type: 'primary',
      selectBindTip:'请选择一条正常状态的数据',
      permissionCode: 'B397',
      selectBind: rows => chooseStop(rows),
      onClick: stopLicence
    },
    {
      name: '复牌',
      type: 'primary',
      permissionCode: 'B398',
      selectBindTip:'请选择一条停牌状态的数据',
      selectBind: rows => chooseRestart(rows),
      onClick: restartLicence
    },{
      name: '操作记录',
      type: 'secondary',
      permissionCode: 'B399',
      onClick: showHist
    },]);
}
const showHist = () => {
  _this.$openModal(<LicenceUserHist param={{licenceType:'credit'}} />, {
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

const addCreditLicenceUser = () => {
  _this.$openModal(<CreditLicenceUserSingle param={{licenceUserId:null,licenceType:'credit'}} />, {
    title:"新增信审牌照",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCreditLicenceUserSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
};

const modifyCreditLicenceUser = () => {
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<CreditLicenceUserSingle param={{licenceUserId:row.id,licenceType:'credit'}} />, {
    title:"修改信审牌照:" +  row.licenceName,
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCreditLicenceUserSingle((errors, values) => {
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

const deleteCreditLicenceUserList = () => {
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

const _renderCreditLicenceUserList = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceUserList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={20}
         autoScroll={true}
         selectionType="single"
         params={{licenceType:'credit'}}
         contextPath={'pre'}
      />
  )
}
</script>
<style lang='less'>
</style>

