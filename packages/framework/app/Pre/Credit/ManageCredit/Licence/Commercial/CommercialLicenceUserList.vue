<template>
  <component :is='_renderCommercialLicenceUserList'></component>
</template>

<script lang="jsx" setup>

import CommercialLicenceUserSingle from './CommercialLicenceUserSingle.vue';
import LicenceUserHist from '../History/LicenceUserHist.vue';
let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.getColumns()[1].title='商务人员'
  _this.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      permissionCode: 'B388',
      icon: 'Icon-Btn-Add-2',
      onClick: addCommercialLicenceUser
    }, {
      name: '修改',
      type: 'primary',
      permissionCode: 'B389',
      selectBindTip:'请选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyCommercialLicenceUser
    },{
      name: '删除',
      type: 'primary',
      permissionCode: 'B390',
      selectBindTip:'请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteCommercialLicenceUserList
    },
    {
      name: '停牌',
      type: 'primary',
      permissionCode: 'B391',
      selectBindTip:'请选择一条正常状态的数据',
      selectBind: rows => chooseStop(rows),
      onClick: stopLicence
    },
    {
      name: '复牌',
      type: 'primary',
      permissionCode: 'B392',
      selectBindTip:'请选择一条停牌状态的数据',
      selectBind: rows => chooseRestart(rows),
      onClick: restartLicence
    },{
      name: '操作记录',
      permissionCode: 'B393',
      type: 'secondary',
      onClick: showHist
    },]);
}
const showHist = () => {
  _this.$openModal(<LicenceUserHist param={{licenceType:'commercial'}} />, {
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
        _this.$Message.success('已复牌！');
      });
    },
    onCancel() {

    }
  })
}

const addCommercialLicenceUser = () => {
  _this.$openModal(<CommercialLicenceUserSingle param={{licenceUserId:null,licenceType:'commercial'}} />, {
    title:"新增商务牌照",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCommercialLicenceUserSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
};

const modifyCommercialLicenceUser = () => {
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<CommercialLicenceUserSingle param={{licenceUserId:row.id,licenceType:'commercial'}} />, {
    title:"修改商务牌照:" +  row.licenceName,
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCommercialLicenceUserSingle((errors, values) => {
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

const deleteCommercialLicenceUserList = () => {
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

const _renderCommercialLicenceUserList = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceUserList"
         formReady={formReady}
         dataReady={dataReady}
         contextPath={'pre'}
         pageSize={20}
         selectionType="single"
         autoScroll={true}
         params={{licenceType:'commercial'}}
      />
  )
}
</script>
<style lang='less'>
</style>

