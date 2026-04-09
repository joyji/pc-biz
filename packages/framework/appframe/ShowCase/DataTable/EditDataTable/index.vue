<!--
 * @Author: rhuang
 * @Date: 2022-03-17 10:09:19
 * @LastEditTime: 2022-04-01 14:56:13
 * @LastEditors: rhuang
 * @Description: EditDataTable
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {EmbedModal} from "@amix/components"


let _this  = getCurrentInstance().proxy

const formReady = (formList) => {
  formList.addButton([
    {
      name: langData.base.appframe.showCase.append,
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: () => addRows()
    },
    {
      name: langData.base.appframe.showCase.detail,
      type: 'primary',
      icon: 'Icon-Btn-Details',
      onClick: () => openPersonInfo()
    },
    {name: langData.base.appframe.showCase.saveAll, type: 'primary', icon: 'save', onClick: () => savePage()},
    {
      name: langData.base.appframe.showCase.saveSelected,
      type: 'primary',
      icon: 'save',
      onClick: () => saveSelectedRows(),
      selectBind: true
    },
    {
      name: langData.base.appframe.showCase.deleteSelected,
      danger: true,
      icon: 'Icon-Btn-Delete1',
      onClick: () => deleteSelectedRows(),
      selectBind: true
    }
  ])
}
const dataReady = (dataList) => {
  _this.dataList = dataList
  dataList.setSelectedRows(dataList.getSelectedRows().concat(['0901']))
  // 设置列表中的内置按钮，
  // 参数一是列属性名，
  // 参数三是在当前列的第几行添加内置按钮(属性名与majorKey保持一直)，如果不传表示整列都添加
  dataList.setEmbedButton(['name'], () => {
    return (
        <EmbedModal
            dataTable={{
              dataFormId: 'demo-BeanPersonList',
              params: {code: 'BeanPersonList'}
            }}
            modal={{

              title: langData.base.appframe.showCase.builtInButtonDialog,
              onOk: (e, row, rowId) => {
                if (row[0]) {
                  // 构造要替换的列表属性及属性值
                  const resetData = {name: row[0].name, gender: row[0].gender}
                  dataList.setDataRow(resetData, rowId)
                } else {
                  _this.$Message.error(langData.base.appframe.showCase.pleaseSelectRow)
                }
              }
            }}
        />
    )
  }, [{id: '0045'}, {id: '0046'}])

  dataList.setCellData('12', 'name', langData.base.appframe.showCase.WJK).then(ret => {
    if (ret) {
      console.log('cellData:', dataList.getCellData('12', 'name'))
    }
  })
}
const savePage = () => {
  _this.dataList.saveData()
      .then(() => {
        _this.$Message.success(langData.base.appframe.showCase.saveSuccess)
      })
}
const saveSelectedRows = () => {
  const dataList = _this.dataList.getSelectedRows()
  _this.dataList.saveData(dataList)
      .then(() => {
        _this.$Message.success(langData.base.appframe.showCase.saveSuccess)
      })
}
const deleteSelectedRows = () => {
  const dataList = _this.dataList.getSelectedRows()
  _this.dataList.deleteRows(dataList)
}
const openPersonInfo = () => {
  const record = _this.dataList.getSelectedRow()
  if (!record) {
    return _this.$Message.error(langData.base.appframe.showCase.pleaseSelectRow)
  }

  _this.$flexTabs.open(`${record.name}${langData.base.appframe.showCase.detailOf}`, 'ShowCase/DataTable/BaseSimpleTable/PersonInfo', {personId: record.id})
}
const addRows = () => {
  _this.dataList.addRow({})
}
const handleChange = (a, b, c) => {
  console.log('rkxir', a, b, c)
}
const render = () => {
  return (
      <EditTable
          dataFormId="demo-EditBeanPersonList"
          dataReady={dataReady}
          formReady={formReady}
          selectionType="multiple"
          editMode={true}
          majorKey='id'
          onChange={handleChange}
      />
  )
}

</script>
<style lang="">

</style>
