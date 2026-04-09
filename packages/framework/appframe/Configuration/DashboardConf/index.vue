<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-12-13 09:41:48
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-13 10:10:30
 * @FilePath: /roface_vue/appframe/Configuration/DashboardConf/index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import HomeBlockPickList from './HomeBlockPickList'


let _this  = getCurrentInstance().proxy

const state = reactive({
  selectedRoleId: '0000',
  dashboardRoleDisplayType: 'none',
  dashboardRoleVoList: null,
  roleVoList: null,
  pickedKey: []
})

const dashboardRoleFormReady = (voList) => {
  state.dashboardRoleVoList = voList
  state.dashboardRoleVoList.setColumnTemplate('action', appendActionHref)

  state.dashboardRoleVoList.addButton([
    {
      name: langData.base.appframe.configuration.associated,
      onClick: addNewRelativetoRole
    }
  ])
}

const dataReady = (dvolit) => {
  state.pickedKey = []
  const rows = dvolit.getData()
  rows && rows.forEach((row) => {
    state.pickedKey.push(row.boardKey)
  })
}

const appendActionHref = (text, record, i) => {
  return (
      <a href="javascript:void(0)" onClick={() => deleteListRow(record)}>
        {langData.base.appframe.configuration.delete}
      </a>
  )
}

const deleteListRow = (record) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', record.boardName)}`,
    onOk: () => {
      state.dashboardRoleVoList.deleteRows([record])
    },
    onCancel: () => {
    }
  })
}

const roleFormReady = (voList) => {
  state.roleVoList = voList
}

const addNewRelativetoRole = () => {
  _this.$openModal(
      <HomeBlockPickList
          roleId={state.selectedRoleId}
          pickedKey={state.pickedKey}
      />,
      {
        title: langData.base.appframe.configuration.addAssociatedComponents,
        defaultButton: true,
        onOk: (modal, component, button) => {
          component.infoSave((err, value) => {
            if (!err) {
              modal.close()
              tableRefresh()
            } else {
              button.setDisabled(false)
            }
          })
        },
        onCancel(a, b) {
        }
      }
  )
}

const rowSelected = (k, row) => {
  state.selectedRoleId = row[0] && row[0].id
  state.dashboardRoleDisplayType = ''
}

const tableRefresh = () => {
  state.dashboardRoleVoList.refresh()
}


const render = () => {
  return (
      <Row>
        <Col span={12}>
          <DataTable
              dataFormId="system-RoleListForDashboard"
              formReady={roleFormReady}
              onSelectRow={rowSelected}
          />
        </Col>
        <Col span={12}>
          <div style={{display: state.dashboardRoleDisplayType}}>
            <DataTable
                dataFormId="configuration-DashboardRoleList"
                formReady={dashboardRoleFormReady}
                params={{roleId: state.selectedRoleId}}
                showPagination={false}
                pageSize={999}
                dataReady={dataReady}
            />
          </div>
        </Col>
      </Row>
  )
}
</script>

<style lang="less">
</style>
