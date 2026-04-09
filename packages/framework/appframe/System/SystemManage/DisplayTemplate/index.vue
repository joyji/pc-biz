<!--
 * @Author: rhuang
 * @Date: 2022-03-11 14:16:06
 * @LastEditTime: 2023-12-07 14:42:38
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <div>
    123
  </div>
</template>
<script lang="jsx" setup>
import * as dataform from '@/lib/dataform'
import {Button, Input, Text} from "@amix/components"


const comSize = 'small'
const ButtonGroup = Button.Group
const Search = Input.Search

let _this  = getCurrentInstance().proxy
_this.pack = ''
_this.code = ''

const state = reactive({
  data: [],
  pageIndex: 0,
  pageSize: 10,
  totalCount: 10,
  columns: [{
    title: '#',
    dataIndex: 'number',
    key: 'number',
    render: (text, record, index) => <span>{index}</span>
  }, {
    title: langData.base.appframe.system.operation,
    dataIndex: 'opt',
    key: 'opt',
    render: (text, record, index) => _createButton(record, index)
  }, {
    title: langData.base.appframe.system.templateNumber,
    dataIndex: 'id',
    key: 'id',
    render: (text, record) => <a onClick={() => createTab(record)}>{text}</a>
  }, {
    title: langData.base.appframe.system.name,
    dataIndex: 'name',
    key: 'name'
  }, {
    title: langData.base.appframe.system.dataModel,
    dataIndex: 'dataModelType',
    key: 'dataModelType',
    render: (text) => <span>{text}</span>
  }, {
    title: langData.base.appframe.system.keyword,
    dataIndex: 'tags',
    key: 'tags',
    render: (text) => <span>{text}</span>
  }]
})
onMounted(() => {
  _getDataformList(state.pageIndex, state.pageSize)
})
const _getDataformList = (index, size, param) => {
  _this.$openLoading()
  dataform.getAdmin(`/dataform/list/1=1/${index}-${size}`, param)
      .then((res) => {
        state.pageIndex = res.index
        state.pageSize = res.size
        state.data = res.dataList
        state.totalCount = res.totalRowCount
        _this.$closeLoading()
      }).catch((err) => {
    _this.$Modal.error({
      title: langData.base.appframe.system.GetTemplateListError,
      content: JSON.stringify(err)
    })
    _this.$closeLoading()
  })
}

const _createButton = (record, index) => {
  return (
      <ButtonGroup>
        <Button onClick={() => _addTemplate(record, index)} icon="plus" type="primary" size={comSize}/>
        <Button onClick={() => _deleteTemplate(record, index)} icon="minus" type="primary" size={comSize}/>
        <Button onClick={() => _cloneTableData(record, index)} icon="copy" type="primary" size={comSize}/>
      </ButtonGroup>
  )
}
const _cloneTableData = (record, index) => {
  const tempArray = [...(state.data || [])]
  _this.pack = record.pack
  _this.code = record.code + 'copy'
  _this.$Modal.confirm({
    title: `${langData.base.appframe.system.willCopyTemplate}${record.id}`,
    content: (
        <div>
          {langData.base.appframe.system.addTemplatePackage}<Text value={that.pack}
                                                                  onChange={value => _this.pack = value}/>
          {langData.base.appframe.system.newTemplateNumber}<Text value={that.code}
                                                                 onChange={value => _this.code = value}/>
        </div>
    ),
    onOk() {
      _this.$openLoading()
      dataform.postAdmin('/dataform/clone', {
        newDataFormId: `${_this.pack && _this.pack.trim()}-${_this.code && _this.code.trim()}`,
        oldDataFormId: record.id
      }).then((res) => {
        tempArray.splice(index + 1, 0, res)
        state.data = tempArray

        _this.$closeLoading()
        _this.$Notify.success({
          message: langData.base.appframe.system.cloneSuccess
        })
      }).catch((e) => {
        _this.$closeLoading()
        _this.$Modal.error({
          title: langData.base.appframe.system.cloningFailed,
          content: JSON.stringify(e)
        })
      })
    }
  })
}

const refresh = () => {
  console.log(langData.base.appframe.system.componentRefresh)
}

const createTab = (record) => {
  _this.$flexTabs.open(`${langData.base.appframe.system.template}:${record.name}`, 'System/SystemManage/DisplayTemplate/TemplateDetail/', {
    dataId: record.id,
    flag: record.flag || false
  })
}
const _addTemplate = (record, index) => {
  const newT = {
    name: langData.base.appframe.system.addTemplate,
    id: `newTemplateDetail${new Date().getTime()}`,
    flag: true
  }
  const tempArray = [...(state.data || [])]
  if (!record) {
    tempArray.push(newT)
  } else {
    tempArray.splice(index + 1, 0, newT)
  }
  state.data = tempArray
  createTab(newT)
}
const _deleteTemplate = (record) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteTemplate,
    content: (
        <div>{langData.base.appframe.system.areYouSureYouWantToDeleteTheTemplate.replace('{id}', record.name || record.id)}</div>
    ),
    onOk() {
      _this.$openLoading()
      dataform.deleteAdmin(`/dataform/${record.id}`)
          .then(() => {
            state.data = state.data.filter(ele => ele.code !== record.code)

            _this.$closeLoading()
            _this.$Notify.success({
              message: langData.base.appframe.system.deleteTemplate.replace('{id}', (record.name || record.id))
            })
          }).catch((e) => {
        _this.$closeLoading()
        _this.$Modal.error({
          title: langData.base.appframe.system.deleteTemplateFailed,
          content: JSON.stringify(e)
        })
      })
    }
  })
}

const _paginationOnChange = (page, pageSize) => {
  _getDataformList(page - 1, pageSize)
}

const _paginationShowSizeChange = (current, size) => {
  _getDataformList(current - 1, size)
}

const _quickSearchRequest = (value, field) => {
  _getDataformList(0, state.pageSize, {[field]: value})
}
const render = () => {

}
</script>
<style lang="">

</style>
