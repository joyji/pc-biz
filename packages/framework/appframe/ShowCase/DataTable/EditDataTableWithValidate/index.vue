<!--
 * @Author: rhuang
 * @Date: 2022-03-21 10:19:50
 * @LastEditTime: 2023-12-07 18:32:05
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Text} from "@amix/components"


let _this  = getCurrentInstance().proxy
const state = reactive({
  value: {},
  selectValue: {}
})
const formReady = (formList) => {
  _this.formList = formList
  formList.addButton([
    {
      name: langData.base.appframe.showCase.save,
      type: 'primary',
      icon: 'save',
      onClick: () => saveListData()
    },
    {
      name: langData.base.appframe.showCase.noValidateSave,
      type: 'primary',
      icon: 'save',
      onClick: () => saveListDataWithoutValidate()
    }
  ])

  // 校验规则
  _this.formList.addValidate('checkNameLength', (value, row, rowList) => {
    console.log(value, row, rowList)
    return new Promise((resolve, reject) => {
      if (value && value.length > 4) {
        resolve({passed: false, message: langData.base.appframe.showCase.nameCannotBeMoreThanFourWords})
      }
      resolve({passed: true, message: ''})
    })
  })
  //  但自定义列并且存在必填校验时，调用updateRowsHandler
  _this.formList.setRequiredColumnTemplate('code', (value, record, index) => {
    return <Text value={value} id={`text${index}`} onBlur={(e) => onBlur(record, e, index)}/>
  })
  const dataVal = _this.formList.getColumnDict('gender')
  const dt1 = dataVal.concat().slice(2)
  const dt2 = dataVal.concat().slice(3)
  console.log(dataVal, '1112', dt1, dt2)
}

const validate = () => {
  return false
}
const onBlur = (record, e, index) => {
  const currentColumn = _this.formList.getColumns().find(item => item.key === 'code').colSource
    _this.formList.updateRowsHandler(e?.target?.value || e, record, index, currentColumn)
}
const selectOnChange = (theValue, index) => {
  const val = state.selectValue
  val[index] = theValue
  state.selectValue = val
}

const timeOnChange = (theValue, index) => {
  const val = state.value
  val[index] = theValue
  state.value = val
}

const dataReady = (dataList) => {
  //        dataList.getData()[1].name = langData.base.appframe.showCase.allen;
}

const saveListData = () => {
  _this.formList.saveData().then(() => {
    _this.$Notify.success(langData.base.appframe.showCase.saveSuccess)
  }).catch((err) => {
    _this.$Notify.error(`${langData.base.appframe.showCase.saveFailed}${err}`)
  })
}

const saveListDataWithoutValidate = () => {
  _this.formList.saveWithoutValidate().then(() => {
    _this.$Notify.success(langData.base.appframe.showCase.saveSuccess)
  })
}

const handleChange = (record, a, b) => {
  console.log(record, a, b, 'aa')
}

const render = () => {
  return (
      <EditTable
          dataFormId="demo-EditBeanWithValidatePersonList"
          dataReady={dataReady}
          formReady={formReady}
          // editMode={true}
          onChange={handleChange}
          // scroll={{ y:200}}
      />
  )
}
</script>
<style lang="">

</style>
