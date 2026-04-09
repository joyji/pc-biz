<template>
  <component :is="_renderTrainManager"/>
</template>

<script lang="jsx" setup>
import ContractSignInfo from './ContractSignInfo.vue'

import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  getSelected: Function
})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton([{
    selectBind: true,
    name: langData.base.appframe.system.editor,
    onClick: editTrainInfo
  }])
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const editTrainInfo = () => {
  openInfoModal(langData.base.appframe.system.editYourCompanyInformation, 'edit')
}

const openInfoModal = (title, operation) => {
  const selectedRows = insThis.voList.getSelectedRows()
  const userId = selectedRows[0] && selectedRows[0].userId
  _this.$openModal(<ContractSignInfo userId={operation === 'edit' ? userId : null}/>, {
    title,
    defaultButton: true,
    operation,
    userId: operation === 'edit' ? userId : null,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      component.trainInfoSave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel: (modal, component) => {
    }
  })
}

const _renderTrainManager = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="contractissue-UpdateContractSignList"
                formReady={formReady}
                contextPath="mid"
                onSelectRow={props.getSelected}
                showTotal
            />
          </Col>
        </Row>

      </div>
  )
}
</script>
<style lang="less">

</style>
