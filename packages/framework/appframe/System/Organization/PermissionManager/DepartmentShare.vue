<template>
  <component :is="_renderDepartmentShare"/>
</template>

<script lang="jsx" setup>
import {cache} from '@amix/tools'


let _this  = getCurrentInstance().proxy

const state = reactive({
  tabsOptions: [],
  dataSource: [],
  treeSelectedOrgId: '_ALL_',
  departmentRadio: true,
  singleRadio: true,
  depLeaderRadio: true
})
// 部门信息
_this.selectedOneName = ''
const {orgId} = cache.getUser()
_this.orgId = orgId
_this.$openLoading()
_this.$rest.get('/org/allOrgTree')
    .then((res) => {
      if(res.code==='00000000'){
        state.dataSource = res.data

      }
      _this.$closeLoading()
    })

const treeOnSelect = (selectedKeys, info) => {
  _this.selectedOneName = info.node.dataRef.value.name
  if (!selectedKeys[0]) {
    state.treeSelectedOrgId = '_ALL_'
    state.departmentRadio = true
  } else {
    state.treeSelectedOrgId = selectedKeys[0]
    state.departmentRadio = false
  }
}

const dataReady = (voList) => {
  _this.voList = voList
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: '个人',
    type: 'primary',
    selectBind: (rows) => isSingleBtnDisabled(rows),
    onClick: openNewSingle
  }, {
    name: '领导',
    type: 'primary',
    selectBind: (rows) => isDepLeaderBtnDisabled(rows),
    onClick: (rows) => openNewDepLeader(rows)
  }, {
    name: '部门',
    type: 'primary',
    selectBind: _this.isBtnDisabled,
    onClick: openNewDepartment
  }])
}

const isBtnDisabled = () => {
  return state.departmentRadio
}

const isSingleBtnDisabled = (rows) => {
  if (rows.length !== 1) {
    return true
  }
  return false
}

const isDepLeaderBtnDisabled = (rows) => {
  if (rows.length !== 1) {
    return true
  }
  const row = rows[0]
  if (row.leader === 'N') {
    return true
  }
  return false
}

const openNewSingle = () => {
  const row = _this.voList.getSelectedRows()[0]
  _this.$flexTabs.open(`个人权限:${row.name}`, 'System/Organization/PermissionManager/Permission', {
    id: row.id
  })
}

const openNewDepLeader = () => {
  const row = _this.voList.getSelectedRows()[0]
  _this.$flexTabs.open(`领导权限:${row.name}`, 'System/Organization/PermissionManager/Permission', {
    orgId: row.orgId,
    id: row.id
  })
}
const openNewDepartment = () => {
  _this.$flexTabs.open(`部门权限:${_this.selectedOneName}`, 'System/Organization/PermissionManager/Permission', {
    departId: state.treeSelectedOrgId
  })
}

const _renderDepartmentShare = () => {
  return (
      <div>
        <div>
          <Row>
            <Col span={5}>
              <Tree
                  showLine
                  defaultExpandedKeys={['0001', '0002']}
                  onSelect={treeOnSelect}
                  dataSource={state.dataSource}
                  nodeTitle="value.name" nodeKey="value.id" childrenKey="children"
              >
              </Tree>
            </Col>
            <Col span={19}>
              <DataTable
                  dataFormId="system-ShareUserList"
                  params={{orgId: state.treeSelectedOrgId}}
                  formReady={formReady}
                  dataReady={dataReady}
              />
            </Col>
          </Row>
        </div>
      </div>
  )
}
</script>
<style lang="less">

</style>
