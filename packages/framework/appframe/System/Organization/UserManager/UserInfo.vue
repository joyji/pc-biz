<template>
  <component :is="renderUserInfo"/>
</template>

<script lang="jsx" setup>
import {Button, DataTablePicker, DetailInfo} from "@amix/components"
import PartTimeOrgInfo from './PartTimeOrgInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  userId: String,
  // readonly: Boolean
})
_this.roUserId = props.userId

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.roUserId) {
    _this.voInfo.setItemVisible('id', true)
  } else {
    _this.voInfo.setValue('status', 'Using')
  }
  _this.voInfo.setItemSuffix('orgname', () => {
    return (
        <DataTablePicker
            dataFormId="system-OrgSummaryList"
            pageSize={5}
            title={langData.base.appframe.system.selectInstitutions}
            onOk={(e, row) => {
              row && _this.voInfo.setValue('orgname', row.name)
              _this.voInfo.setValue('orgId', row.id)
            }}
        />
    )
  })

  _this.voInfo.setItemOnChange('userType', (value) => userTypeOnChange(value))
  _this.voInfo.setItemSuffix('leaderName', () => {
    return (
        <DataTablePicker
            dataFormId="system-UserListForLeader"
            pageSize={5}
            title={'请选择导师'}
            onOk={(e, row) => {
              row && _this.voInfo.setValue('leaderName', row.name)
              _this.voInfo.setValue('leader', row.id)
            }}
        />
    )
  })

  const userType = _this.voInfo.getValue('userType');
  if (userType) {
    userTypeOnChange(userType);
  }
}

const userTypeOnChange = (value) => {
  if (value === '1') { // 预备权限
    _this.voInfo.setItemRequired('leaderName', true);
    _this.voInfo.setItemVisible('leaderName', true);
  } else {
    _this.voInfo.setItemRequired('leaderName', false);
    _this.voInfo.setItemVisible('leaderName', false);
  }
}

const userInfoSave = () => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      refresh()
    }
  })
}

const formReady = (voList) => {
  _this.voList = voList
  // _this.voList.addButton([{
  //   name: langData.base.appframe.system.add,
  //   onClick: addPartTimeOrg,
  //   type: 'primary',
  //   icon: 'save'
  // }, {
  //   name: langData.base.appframe.system.detail,
  //   selectBind: true,
  //   onClick: viewPartTimeOrg,
  //   type: 'primary',
  //   icon: 'Icon-Btn-Details'
  // }, {
  //   name: langData.base.appframe.system.delete,
  //   selectBind: true,
  //   onClick: deletePartTimeOrg,
  //   type: 'primary',
  //   icon: 'Icon-Btn-Delete1'
  // }])
}

const viewPartTimeOrg = () => {
  const rows = _this.voList.getSelectedRows()
  if (!rows || rows.length !== 1) {
    _this.$Notify.warn(langData.base.appframe.system.pleaseSelectRecordToView)
    return
  }
  _this.$openModal(<PartTimeOrgInfo partTimeId={rows[0].id} userId={_this.roUserId}/>, {
        defaultButton: true,
        title: langData.base.appframe.system.partTimeInstitutionsDetails,
        width: '35%',
        onOk: (modal, component, btn) => {
          component.relateUser((err) => {
            if (!err) {
              modal.close()
              refresh()
            } else {
              btn.setDisabled(false)
            }
          })
        }
      }
  )
}

const addPartTimeOrg = () => {
  _this.$openModal(<PartTimeOrgInfo userId={_this.roUserId}/>, {
        defaultButton: true,
        title: langData.base.appframe.system.addInstitutions,
        width: '35%',
        onOk: (modal, component, btn) => {
          component.relateUser((err) => {
            if (!err) {
              modal.close()
              refresh()
            } else {
              btn.setDisabled(false)
            }
          })
        }
      }
  )
}

const deletePartTimeOrg = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteAgencyConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    okText: langData.base.appframe.system.ok,
    cancelText: langData.base.appframe.system.cancel,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    }
  })
}

const refresh = () => {
  _this.voList.refresh()
}

const renderUserInfo = () => {
  return (
      <Row>
        <Col span={12}>
          <div style={{backgroundColor: '#FAFAFA', marginLeft: '10px', marginRight: '10px'}}>
            <Button type='primary' style={{display: _this.roUserId ? '' : 'none'}}
                    onClick={userInfoSave}>{langData.base.appframe.system.save}</Button>
            <DetailInfo
                dataFormId="system-UserInfo"
                dataReady={dataReady}
                params={{userId: _this.roUserId}}
            />
          </div>
        </Col>
        <Col span={12}>
          <div style={{backgroundColor: '#FAFAFA', marginLeft: '10px', marginRight: '10px'}}>
            <h3>{langData.base.appframe.system.partTimeInstitutions}</h3>
            <DataTable
                dataFormId="system-UserOrgList"
                formReady={formReady}
                params={{userId: _this.userId}}
                selectionType="multiple"
                showPagination={false}
            />
          </div>
        </Col>
      </Row>
  )
}

</script>
<style lang="less">

</style>
