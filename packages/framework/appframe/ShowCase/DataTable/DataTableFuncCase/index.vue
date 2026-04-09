<!--
 * @Author: rhuang
 * @Date: 2022-03-21 11:15:54
 * @LastEditTime: 2023-12-08 10:21:20
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({})
const state = reactive({
  editMode: false,
  selectionType: 'single',
  closeSelection: false,
  enableButtonBar: true,
  bordered: true,
  showPagination: true,
  pageSize: 20
})

const formReady = (formList) => {
  _this.formList = formList

  formList.addButton([
    {
      name: langData.base.appframe.showCase.accessSelectedLineArray,
      type: 'primary',
      onClick: () => getSelectedRows(),
      selectBind: true
    },
    {
      name: langData.base.appframe.showCase.getAllSelectedArray,
      type: 'primary',
      onClick: () => getAllSelectedRows(),
      selectBind: false
    },
    {
      name: langData.base.appframe.showCase.getSelectedIndustryValue,
      type: 'primary',
      onClick: () => getSelectedRowValue(),
      selectBind: true
    },
    {
      name: langData.base.appframe.showCase.call,
      type: 'primary',
      onClick: () => doInvokeHandlerMethod(),
      selectBind: true
    }
  ])
}

const dataReady = (dataList) => {
  _this.dataList = dataList
  // dataList.setSelectedRows(['0044', '0055', '0047'])

  dataList.setTableFooter((bodyData) => {
    const summarizes = bodyData.summarizes
    const totalSummarizes = bodyData.totalSummarizes

    /** langData.base.appframe.showCase.null，自己定义内容以及样式 */
    return <tfoot className="summary-footer">
            <tr>
                <td rowSpan={2} colSpan={3} className="header" style={{position:'sticky',left:0,textAlign:'center'}}>{langData.base.appframe.showCase.subtotal}</td>
                <td rowSpan={2} colSpan={2}></td>
                <td>{langData.base.appframe.showCase.firstBorn}</td>
                <td>{langData.base.appframe.showCase.average}</td>
                <td>{langData.base.appframe.showCase.lightest}</td>
                <td>{langData.base.appframe.showCase.sum}</td>
            </tr>
            <tr>
                <td><DatePicker isTable value={summarizes.birth} reading/></td>
                <td>{summarizes.height}</td>
                <td>{summarizes.weight}</td>
                <td><Currency isTable value={summarizes.monthIncome} decimalDigits={2}  reading/></td>
            </tr>
            <tr>
                <td rowSpan={2} colSpan={3} className="header" style={{position:'sticky',left:0,textAlign:'center'}}>{langData.base.appframe.showCase.total}</td>
                <td rowSpan={2} colSpan={2}></td>
                <td>{langData.base.appframe.showCase.firstBorn}</td>
                <td>{langData.base.appframe.showCase.average}</td>
                <td>{langData.base.appframe.showCase.lightest}</td>
                <td>{langData.base.appframe.showCase.sum}</td>
            </tr>
            <tr>
                <td><DatePicker isTable value={totalSummarizes.birth} reading/></td>
                <td>{totalSummarizes.height}</td>
                <td>{totalSummarizes.weight}</td>
                <td><Currency isTable value={totalSummarizes.monthIncome} decimalDigits={2}  reading/></td>
            </tr>
            </tfoot>
        });
  dataList.setFooter((bodyData) => {
    return <div>{langData.base.appframe.showCase.listOfFootnote}</div>
  })
  // dataList.setSelectedRows([{id: '14'}, {id: '1'}]);
}

const addBtn = () => {
  _this.formList.addButton([{
    name: langData.base.appframe.showCase.buttonToAddShow,
    danger: true,
    onClick: () => {
      _this.$Message.info(langData.base.appframe.showCase.addButtonAlreadyClick)
    }
  }])
}

const getSelectedRow = () => {
  const row = _this.dataList.getSelectedRow()

  _this.$Notify.success({
    message: langData.base.appframe.showCase.accessToRadioSelectedObjectOrMuchChooseFirstSelectedObject,
    description: JSON.stringify(row)
  })
}

const getSelectedRows = () => {
  const rows = _this.dataList.getSelectedRows()
  _this.$Notify.success({
    message: langData.base.appframe.showCase.accessSelectedRow,
    description: JSON.stringify(rows)
  })
}

const getAllSelectedRows = () => {
  const rows = _this.dataList.getAllSelectedRows()
  _this.$Notify.success({
    message: langData.base.appframe.showCase.accessSelectedRow,
    description: JSON.stringify(rows)
  })
  console.log(rows)
}

const doInvokeHandlerMethod = () => {
  const row = _this.dataList.getSelectedRow()
  _this.dataList.invoke('createNewPerson', row)
      .then((data) => {
        _this.$Notify.info(`${langData.base.appframe.showCase.identificationCode}${data.code},${langData.base.appframe.showCase.chineseName}${data.chnName}`)
      })
}

const getSelectedRowValue = () => {
  const id = _this.dataList.getSelectedValue('id')

  _this.$Notify.success({
    message: langData.base.appframe.showCase.directAccessSelectedRowsID,
    description: id
  })
}

const getData = () => {
  const data = _this.dataList.getData()
  _this.$Notify.success({
    message: langData.base.appframe.showCase.returnListOfAllData,
    description: JSON.stringify(data)
  })
  console.log(data)
}

const setSelectedRows = () => {
  // _this.dataList.setSelectedRows([9]);
  _this.dataList.setSelectedRows([{id: '0470'}, {code: 'P1015'}])
}

const saveData = () => {
  _this.dataList.saveData()
      .then((res) => {
        _this.$Notify.success({
          message: langData.base.appframe.showCase.saveSuccess,
          description: JSON.stringify(res)
        })
      }).catch((error) => {
    console.log(langData.base.appframe.showCase.insideTemplateHandleExceptions + error)
  })
}

const saveSelectedRows = () => {
  const rows = _this.dataList.getSelectedRows()
  _this.dataList.saveData(rows)
      .then((res) => {
        _this.$Notify.success({
          message: langData.base.appframe.showCase.saveSuccess,
          description: JSON.stringify(res)
        })
      }).catch((error) => {
    console.log(langData.base.appframe.showCase.insideTemplateHandleExceptions + error)
  })
}

const deleteSelectedRows = () => {
  const rows = _this.dataList.getSelectedRows()
  _this.dataList.deleteRows(rows)
      .then(res => {
        _this.$Notify.success({
          message: langData.base.appframe.showCase.deleteSuccessful,
          description: JSON.stringify(res)
        })
      }).catch((error) => {
    console.log(langData.base.appframe.showCase.insideTemplateHandleExceptions + error)
  })
}

const setColumnTemplate = () => {
  _this.dataList.setColumnTemplate('name', (text, record, index) => {
    return <a>{text}</a>
  })
}

const setColumnVisible = (visible) => {
  _this.formList.setColumnVisible('birth', visible)
}

const addRow = () => {
  _this.$Notify.success({
    message: langData.base.appframe.showCase.prompt,
    description: langData.base.appframe.showCase.possibleEnsureNotAddEmptyObject
  })
  _this.formList.addRow({id: Math.random().toString().substr(2, 4), name: langData.base.appframe.showCase.firstDay}, 5)
}

const removeSelectedRows = () => {
  _this.dataList.setSelectedRows([{id: null}])
}

const removeData = () => {
  _this.formList.removeData()
}

const refresh = () => {
  _this.formList.refresh()
}

const switchSelectMode = () => {
  state.selectionType = state.selectionType === 'single' ? 'multiple' : 'single'
}

const openAndCloseSelectMode = () => {
  state.closeSelection = !state.closeSelection
}

const openAndCloseEditMode = (api) => {
  if (api) {
    _this.formList.setEditMode(true)
  } else {
    state.editMode = !state.editMode
  }
}

const setRowsEditMode = () => {
  const rows = _this.formList.getSelectedRows()
  if (rows.length === 0) {
    _this.$Message.info('请选择一行')
  } else if (rows.length > 1) {
    _this.$Message.info('只能选择一行')
  }
  _this.formList.setRowsEditMode(rows)
}

const setRowsReadOnly = () => {
  const rows = _this.formList.getSelectedRows()
  if (rows.length === 0) {
    _this.$Message.info('请选择一行')
  } else if (rows.length > 1) {
    _this.$Message.info('只能选择一行')
  }
  _this.formList.setRowsReadOnly(rows)
}

const setColumnsEditMode = () => {
  _this.formList.setColumnsEditMode(['name', 'gender'])
}

const setColumnsReadOnly = () => {
  _this.formList.setColumnsReadOnly(['name', 'gender'])
}

const getColumnDict = () => {
  const dic = _this.formList.getColumnDict('gender')
  _this.$Notify.success({
    message: langData.base.appframe.showCase.obtainGender,
    description: JSON.stringify(dic)
  })
}

const setColumnDict = () => {
  _this.formList.setColumnDict('gender', [{code: '1', name: langData.base.appframe.showCase.male}, {
    code: '2',
    name: langData.base.appframe.showCase.female
  }])
  const dic = _this.formList.getColumnDict('gender')
  _this.$Notify.success({message: langData.base.appframe.showCase.genderReset})
}

const getPagination = () => {
  const pagination = _this.formList.getPagination()

  _this.$Notify.success({
    message: langData.base.appframe.showCase.paginationInformation,
    description: JSON.stringify(pagination)
  })
}

const onSelectRow = (keys, rows) => {
  console.log(keys, rows)
  _this.$Message.info(rows.map(item => item.name).toString())
}

const setEnableBtnGroup = () => {
  state.enableButtonBar = !state.enableButtonBar
}

const openAndCloseBordered = () => {
  state.bordered = !state.bordered
}

const onPageChanged = (pagination) => {
  console.log(langData.base.appframe.showCase.pageToMonitor, pagination)
}

const showPagination = () => {
  state.showPagination = !state.showPagination
}

const setPageSize = () => {
  state.pageSize = 25
}

const closePagination = () => {
  state.showPagination = false
}

const handleBtnClick = (record) => {
  console.log('record:', record)
}

const handleBtnDelete = (record) => {
  _this.formList.deleteRow(record)
}

const addColumnButton = () => {
  _this.formList.addColumnButton([{
    name: langData.base.appframe.showCase.detail,
    onClick: handleBtnClick
  }, {
    name: langData.base.appframe.showCase.delete,
    onClick: handleBtnDelete
  }], 136, 'suffix', langData.base.appframe.showCase.columnHeading)
}

const addColumn = () => {
  const column = {
    title: langData.base.appframe.showCase.addColumnInterfaceCareful,
    key: '__danger',
    render: (text, record, index) => <Button>{langData.base.appframe.showCase.careful}</Button>
  }
  _this.formList.addColumn(column)
}

const removeColumn = () => {
  _this.formList.removeColumn('__danger', () => {
    _this.$Notify.success({
      message: langData.base.appframe.showCase.columnDeletedSuccessful,
      description: langData.base.appframe.showCase.carefulOperateInterface
    })
  })
}

const setFilterTemplate = () => {
  _this.formList.setFilterTemplate((filter, dict, column) => {
    return (
        <a>{langData.base.appframe.showCase.customizeYourTemplateHere}</a>
    )
  })
}

const setFilterItemTemplate = () => {
  _this.formList.setFilterItemTemplate('gender', (filter, dict) => {
    return (
        <a>{langData.base.appframe.showCase.customizeYourTemplateHere}</a>
    )
  })
}

const getFilter = () => {
  _this.$Notify.success({
    message: langData.base.appframe.showCase.filterValue,
    description: JSON.stringify(_this.formList.getFilter())
  })
}

const exportExcelAll = (flag) => {
  _this.formList.exportExcel(flag)
}

const exportExcelCurrent = (flag) => {
  _this.formList.exportExcel(flag)
}

const setFilterValue = () => {
  _this.formList.setFilterValue({gender: '2'})
}

const setRowTemplate = () => {
  _this.formList.setRowTemplate([{id: '0467'}, {id: '0468'}], (text, record, index) => {
    return <a>{`${text}(${langData.base.appframe.showCase.lineTemplateSettings})`}</a>
  })
}

const getDataSource = () => {
  // console.log('jdfiosafj:',_this.formList.getData());
}

const onBeforeRenderData = (dataSource) => {
  console.log(dataSource)

  _this.$Notify.success({
    message: langData.base.appframe.showCase.callbackData,
    description: JSON.stringify(dataSource)
  })
}

const handleColumnChange = (record, column) => {
  console.log(record, column)

  _this.$Notify.success({
    message: `record${langData.base.appframe.showCase.value}`,
    description: JSON.stringify(record)
  })
  _this.$Notify.success({
    message: `column${langData.base.appframe.showCase.value}`,
    description: JSON.stringify(column)
  })
}
const setColumnFixed = () => {
  // 1.需要指定scroll={{ x: 1500 }}
  // 2.需要给固定的列设置列宽 【在显示模板设置】
  // 3.不能使用setTableFooter
  _this.formList.setTableFooter(null) // 此处因为在别处设置了模板，所以在此处关闭
  _this.formList.setColFixed(['monthIncome'], 'right')
}
const setMergeColumns = () => {
  _this.formList.setMergeColumns(['gender'])
}

const setColumnTips = () => {
  _this.formList.setColumnTips(langData.base.appframe.showCase.manuallyPrompt, () => {
    _this.$Notify.info({
      message: langData.base.appframe.showCase.prompt,
      description: langData.base.appframe.showCase.callbackFunctionExe
    })
  })
}

const setCellData = () => {
  _this.formList.setCellData('0053', 'name', langData.base.appframe.showCase.WJK).then(ret => {
    if (ret) {
      console.log('cellData:', _this.formList.getCellData('0053', 'name'))
    }
  })
}

const getCellData = () => {
  // const result = _this.formList.getCellData('0049','name');
  const result = _this.formList.getCellData(['0049'], ['name'])
  // const result = _this.formList.getCellData(['0049', '0053', '0044'],'name');
  // const result = _this.formList.getCellData(['0049', '0053', '0044'],['name', 'gender']);
  _this.$Notify.info({
    message: '',
    description: JSON.stringify(result)
  })
  console.log(result)
}

const setCellEdit = () => {
  // _this.formList.setCellEdit('0053','name');
  // _this.formList.setCellEdit(['0053', '0044'],'name');
  _this.formList.setCellEdit(['20619', '0470'], ['name', 'gender'])
}

const setCellReadOnly = () => {
  // _this.formList.setCellReadOnly('0053','name');
  // _this.formList.setCellReadOnly(['0053', '0044'],'name');
  _this.formList.setCellReadOnly(['20619', '0470'], ['name', 'gender'])
}

const getAllData = () => {
  _this.formList.getAllData(1000).then(res => {
    console.log(res)

    _this.$Modal.info({
      title: langData.base.appframe.showCase.getAllData,
      content: JSON.stringify(res.dataList)
    })
  })
}
const render = () => {
  return (
      <Row>
        <Col span={5} style={{marginTop: '50px'}}>
          <RadioGroup value="small">
            <Button onClick={() => addBtn()}>{langData.base.appframe.showCase.addButton}</Button>
            <Button onClick={() => refresh()}>{langData.base.appframe.showCase.refreshList}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => saveData()}><Icon type="Icon-Btn-Save-3"/>{langData.base.appframe.showCase.save}</Button>
            <Button
                onClick={() => openAndCloseEditMode()}>{`${langData.base.appframe.showCase.open}/${langData.base.appframe.showCase.closeEdit}`}</Button>
            <Button onClick={() => openAndCloseEditMode('api')}>{langData.base.appframe.showCase.openEdit}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => saveSelectedRows()}><Icon
                type="Icon-Btn-Save-3"/>{langData.base.appframe.showCase.saveSelected}</Button>
            <Button onClick={() => deleteSelectedRows()}>{langData.base.appframe.showCase.deleteSelected}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => setSelectedRows()}>{langData.base.appframe.showCase.setSelected}</Button>
            <Button onClick={() => removeSelectedRows()}>{langData.base.appframe.showCase.unSelected}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => setColumnTemplate()}>{langData.base.appframe.showCase.setColumnTemplate}</Button>
            <Button onClick={() => setRowTemplate()}>{langData.base.appframe.showCase.setLineTemplate}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => addRow()}>{langData.base.appframe.showCase.addLine}</Button>
            <Button onClick={() => addColumn()}>{langData.base.appframe.showCase.addColumn}</Button>
            <Button onClick={() => removeColumn()}>{langData.base.appframe.showCase.removeColumn}</Button>
            <Button onClick={() => addColumnButton()}>{langData.base.appframe.showCase.addColumnButton}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => getData()}>{langData.base.appframe.showCase.getData}</Button>
            <Button onClick={() => removeData()}>{langData.base.appframe.showCase.removeData}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button
                onClick={() => setColumnVisible(false)}>{langData.base.appframe.showCase.columnIsNotVisible}</Button>
            <Button onClick={() => setColumnVisible(true)}>{langData.base.appframe.showCase.columnIVisible}</Button>
            ({langData.base.appframe.showCase.birthday}）
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => switchSelectMode()}>{langData.base.appframe.showCase.radio}</Button>
            <Button onClick={() => openAndCloseSelectMode()}>{langData.base.appframe.showCase.SelectOpen}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => setColumnsEditMode()}>{langData.base.appframe.showCase.openColumnEditor}</Button>
            <Button onClick={() => setColumnsReadOnly()}>{langData.base.appframe.showCase.closeColumnEditor}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => setRowsEditMode()}>{langData.base.appframe.showCase.openLineEdit}</Button>
            <Button onClick={() => setRowsReadOnly()}>{langData.base.appframe.showCase.closeLineEdit}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => getColumnDict()}>{langData.base.appframe.showCase.getColumnDictionary}</Button>
            <Button onClick={() => setColumnDict()}>{langData.base.appframe.showCase.setColumnDictionary}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => getPagination()}>{langData.base.appframe.showCase.obtainPagination}</Button>
            <Button onClick={() => setPageSize()}>{langData.base.appframe.showCase.setPageNumber}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => showPagination()}>{langData.base.appframe.showCase.showHiddenPager}</Button>
            <Button onClick={() => closePagination()}>{langData.base.appframe.showCase.closePage}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => setEnableBtnGroup()}>{langData.base.appframe.showCase.showHiddenButtonGroup}</Button>
            <Button onClick={() => openAndCloseBordered()}>{langData.base.appframe.showCase.borderLine}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => setFilterValue()}>{langData.base.appframe.showCase.modifyFilterValue}</Button>
            <Button onClick={() => getFilter()}>{langData.base.appframe.showCase.takeFilterValues}</Button>
            {/* <Button onClick={getDataSource}>{langData.base.appframe.showCase.getData}</Button> */}
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => setColumnFixed()}>{langData.base.appframe.showCase.fixedColumn}</Button>
          </RadioGroup>

          <RadioGroup value="small">
            <Button onClick={() => setMergeColumns()}>{langData.base.appframe.showCase.chopper}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => setColumnTips()}>{langData.base.appframe.showCase.setColumnSuspendedHints}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => getCellData()}>{langData.base.appframe.showCase.obtainCellValue}</Button>
            <Button onClick={() => setCellData()}>{langData.base.appframe.showCase.setCellValue}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => setCellEdit()}>{langData.base.appframe.showCase.cellEditable}</Button>
            <Button onClick={() => setCellReadOnly()}>{langData.base.appframe.showCase.cellUnEdit}</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => getAllData()}>{langData.base.appframe.showCase.getAllTheDataFromTheBack}</Button>
          </RadioGroup>

        </Col>
        <Col span={19}>
          <EditTable
              dataFormId="demo-BeanPersonList"
              dataReady={dataReady}
              formReady={formReady}
              closeSelection={state.closeSelection}
              // selectionType={state.selectionType}
              editMode={state.editMode}
              enableButtonBar={state.enableButtonBar}
              onSelectRow={onSelectRow}
              bordered={state.bordered}
              onPageChanged={onPageChanged}
              showPagination={state.showPagination}
              pageSize={state.pageSize}
              majorKey="id"
              size={'small'}
              selectionType={'multiple'}
              // requestData={false}
              // hideAdBtn
              // containerStyle={{ width: 500, height: '100%' }}
              // searchMultiple // 已废弃，请使用crossPageSelect属性
              // crossPageSelect
              onChange={handleColumnChange}
              scroll={{x: 1500}}
              buttonOffsetTop={50}

              // adSearchColumn={2}
              // clearBtn
              // onBeforeRenderData={_this.onBeforeRenderData}
              // nowrap={false}
              // mergeColumns={['gender']}
              // buttonOffsetLeft={200}
              // simpleTable
              // pageSizeOptions={['15', '25', '35', '50', '65', '105', '305']}
          />
        </Col>
      </Row>
  )
}

</script>
<style lang="less">
@import "./style/index.less";
</style>
