<template>
  <component :is="_renderRoleManager"/>
</template>

<script lang="jsx" setup>
import RoleInfo from './RoleInfo'


let _this  = getCurrentInstance().proxy

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: '查看',
    type: 'primary',
    onClick: viewRoleInfo
  },{
    name: langData.base.appframe.system.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openRoleInfo
  }, {
    name: langData.base.appframe.system.delete,
    danger: true,
    selectBind: true,
    onClick: deleteRole
  }])
}

const dataReady = (voList) => {
  _this.voList.setColumnTemplate('name', (text, record, i) => {
    return (<a onClick={() => clickName(record)}>{text}</a>)
  })
}

const clickName = (row) => {
  const curId = row.id ? row.id : null
  const curName = row.name ? row.name : langData.base.appframe.system.role
  _this.$flexTabs.open(`${curName}-${langData.base.appframe.system.detailedInformation}`, 'System/Organization/RoleManager/RoleTab', {
    roleId: curId,
    roleCode: row.code || null
  })
}

const viewRoleInfo = () => {
  const row = _this.voList.getSelectedRow();
  if (row ) {
    clickName(row)
  } else {
    _this.$Message.warn("请选中一条记录");
  }
}

const openRoleInfo = (row) => {
  _this.$openModal(<RoleInfo type = 'add'/>, {
    title: langData.base.appframe.system.addRole,
    defaultButton: true,
    width: '35%',
    refresh: tableRefresh,
    onOk(a, b, btn) {
      b.roleInfoSave(null, (err, value) => {
        if (!err) {
          a.close()
        }
      })
      btn.setLoading(false)
    },
    onCancel(a, b) {
    }
  })
}

const deleteRole = () => {
  const that = _this
  const selectedRows = that.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }

  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', selectedRows[0].name)}`,
    onOk() {
      that.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderRoleManager = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="system-RoleList"
                formReady={formReady}
                dataReady={dataReady}
            />
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="less">

</style>
