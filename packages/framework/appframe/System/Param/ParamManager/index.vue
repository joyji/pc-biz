<template>
  <component :is='_renderParamManager'></component>
</template>

<script lang="jsx" setup>
import ParamTab from './ParamTab'
import ParamInfo from './ParamInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({})
const attrs = useAttrs()
const state = reactive({
  paramCode: null,
  paramTabDisplayType: 'none'
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.system.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openParamInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.system.delete,
    onClick: deleteParam
  }
  ])
}

const selectRow = (key, rows) => {
  if (rows.length > 0) {
    state.paramCode = rows[0].code
    state.paramTabDisplayType = ''
  }
}

const openParamInfo = () => {
  _this.$openModal(<ParamInfo refresh={tableRefresh}/>, {
    defaultButton: true,
    title: langData.base.appframe.system.addParameter,
    width: '35%',
    add: true,
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
        component.summarySave((err, value) => {
          if (!err) {
            modal.close()
          } else {
            btn.setLoading(false)
          }
        })
      // tableRefresh()
    }
  })
}

const deleteParam = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', selectedRows[0].name)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
      tableRefresh()
    },
    onCancel: () => {

    }
  })
}

const tableRefresh = () => {
  state.paramCode = null
  state.paramTabDisplayType = 'none'
  _this.voList.refresh()
}

const _renderParamManager = () => {
  return (
      <Row gutter={12}>
        <Col span={12}>
          <DataTable
              dataFormId="system-ParamList"
              formReady={formReady}
              onSelectRow={selectRow}
              hideAdBtn={true}
          />
        </Col>

        <Col span={12}>
          <div style={{display: state.paramTabDisplayType}}>
            <ParamTab {...props} {...attrs} paramCode={state.paramCode}/>
          </div>
        </Col>
      </Row>
  )
}
</script>
<style lang='less'>

</style>
