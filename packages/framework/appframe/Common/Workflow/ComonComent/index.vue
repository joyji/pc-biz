<!--
 * @Author: rhuang
 * @Date: 2022-04-18 10:25:36
 * @LastEditTime: 2022-04-18 14:46:30
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import WorkflowCommonCommentInfo from './ComnComentInfo'


let _this  = getCurrentInstance().proxy
const formReady = (voList) => {
  _this.voList = voList

  voList.addButton([
    {
      name: langData.base.appframe.common.add,
      type: 'primary',
      onClick: () => openCommentSummary(true)
    },
    {
      name: langData.base.appframe.common.detail,
      type: 'primary',
      selectBind: true,
      onClick: () => openCommentSummary(false)
    },
    {
      name: langData.base.appframe.common.delete,
      selectBind: true,
      onClick: deleteSelectedRows
    }
  ])
}

const openCommentSummary = (flag) => {
  const selectRow = _this.voList.getSelectedRow()
  _this.$openModal(<WorkflowCommonCommentInfo refresh={tableRefresh}/>, {
    title: selectRow && selectRow.id ? langData.base.appframe.common.editOpinions : langData.base.appframe.common.addOpinions,
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.summarySave((err) => {
        if (!err) {
          modal.close()
          tableRefresh()
        } else {
          btn.setLoading(false)
        }
      })
      tableRefresh()
    },
    id: !flag && selectRow && selectRow.id
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const deleteSelectedRows = () => {
  const dataList = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.deleteAsk,
    onOk: () => {
      _this.voList.deleteRows(dataList)
    },
    onCancel: () => {

    }
  })
}

const render = () => {
  return (
      <div>
        <DataTable
            dataFormId="configuration-WorkflowCommonCommentList"
            formReady={formReady}
        />
      </div>
  )
}
</script>
<style lang="">

</style>
