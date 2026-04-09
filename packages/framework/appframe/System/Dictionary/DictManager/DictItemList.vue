<!--
 * @Author: xhan4
 * @Date: 2022-05-19 17:55:26
 * @LastEditTime: 2023-12-13 14:45:44
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DictItemList
-->
<template>
  <component :is='_renderDictItemList'></component>
</template>

<script lang="jsx" setup>
import DictItemInfo from './DictItemInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  dictCode: String
})
const state = reactive({
  dictItemCode: null
})

const selectRow = (key, rows) => {
  state.dictItemCode = rows[0].code
}

const dataReady = (voList) => {
  _this.voList = voList;
}

const openDictItemInfoModal = (dictItemCode, title) => {
  _this.$openModal(
      <DictItemInfo
          dictCode={props.dictCode}
          dictItemCode={dictItemCode}
          refresh={tableRefresh}
      />, {
        title,
        defaultButton: true,
        onOk: (modal, component, btn) => {
          component.dictItemInfoSave((err, values) => {
            if (err) {
              btn.setDisabled(false);
            } else {
              modal.close();
            }
          })
        }
      })
}

const deleteDictItem = () => {
  const selectedRows = _this.voList.getAllSelectedRows()
  for (const dictItem of selectedRows) {
    if (dictItem.status === '1') {
      _this.$Notify.error(`字典明细项[${dictItem.name}]状态为有效无法删除！`)
      return
    }
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderDictItemList = () => {
  return (
      <div>
        <DataTable
            dataFormId="system-DictItemList"
            params={{dictCode: props.dictCode}}
            dataReady={dataReady}
        >
          {{
            buttons: (selectedRows) => (
                <>
                  <Button
                      type="primary"
                      icon="Icon-Btn-Add-2"
                      onClick={() => openDictItemInfoModal(null, langData.base.appframe.system.addDataDictionaryEntry)}
                  >
                    {langData.base.appframe.system.add}
                  </Button>
                  <Button
                      danger
                      disabled={selectedRows.length === 0}
                      onClick={deleteDictItem}
                  >
                    {langData.base.appframe.system.delete}
                  </Button>
                </>
            ),
            name: (text, record) => (
                <a
                    onClick={() => openDictItemInfoModal(record.code, langData.base.appframe.system.checkDataDictionaryEntry)}
                >
                  {text}
                </a>
            )
          }}
        </DataTable>
      </div>
  )
}
</script>
<style lang='less'>

</style>
