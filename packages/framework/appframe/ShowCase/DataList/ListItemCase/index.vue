<!--
 * @Author: rhuang
 * @Date: 2022-03-31 14:11:28
 * @LastEditTime: 2022-03-31 16:29:22
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {ListItem} from "@amix/components"


let _this  = getCurrentInstance().proxy
const openPersonInfo = (row) => {
  _this.$flexTabs.open(`${row.name}${langData.base.appframe.showCase.detailOf}`, 'ShowCase/DataTable/BaseSimpleTable/PersonInfo', {personId: row.id})
}

const ageOnChange = (value) => {
  _this.dataList.setFilterValue({age: value}, () => {
    _this.dataList.doSearch()
  })
}

const genderOnChange = (e) => {
  const genderValue = e.target.value
  _this.dataList.setFilterValue({gender: genderValue}, () => {
    _this.dataList.doSearch()
  })
}

const buildFilter = (dataList) => {
  _this.dataList = dataList
  _this.dataList.setFilterExpanded(false)
  _this.dataList.setFilterFooterVisible(false)
  // voList.setFilterTemplate(() => {
  //     const marks = {
  //         10: '10',
  //         20: '20',
  //         30: {
  //             style: {
  //                 color: '#f50',
  //             },
  //             label: <strong>30</strong>,
  //         },
  //         40: {
  //             style: {
  //                 color: '#f50',
  //             },
  //             label: <strong>40</strong>,
  //         },
  //         50: '50',
  //         60: '60',
  //     };

  //     return (
  //         <div style={{width:'100%'}}>
  //             <h4>年龄:</h4>
  //             <Slider range marks={marks} defaultValue={[18, 36]} min={8} max={68}
  //                     onAfterChange={ageOnChange}/>
  //             <h4>性别:</h4>
  //             <RadioGroup defaultValue="horizontal" onChange={genderOnChange}>
  //                 <RadioButton value="1">男</RadioButton>
  //                 <RadioButton value="2">女</RadioButton>
  //                 <RadioButton value="0">未知性别</RadioButton>
  //             </RadioGroup>
  //         </div>);
  // })
}
const buildRowTemplate = (dataList) => {
  dataList.setRowTemplate((paginationData, row) => {
    const dictItem = dataList.getDictItem('gender', row.gender)
    const genderName = (dictItem && dictItem.name) || ''

    const columnMeta = dataList.getColumnMeta('gender')
    const columnName = (columnMeta && columnMeta.name) || ''

    const columnMeta1 = dataList.getColumnMeta('birth')
    const columnName1 = (columnMeta1 && columnMeta1.name) || ''

    return (<div>
      <h4><a onClick={() => openPersonInfo(row)}>{row.name}</a><sub>{row.code}</sub></h4>
      <span>{langData.base.appframe.showCase.column}{columnName}:{genderName}</span>&nbsp;&nbsp;
      <span>{columnName1}:{row.birth}</span>
    </div>)
  })
}

const dataReady = (dataList) => {
  buildFilter(dataList)
  buildRowTemplate(dataList)
}

const formReady = (dataList) => {
  dataList.addButton([
    {
      name: langData.base.appframe.showCase.showAllData,
      selectBind: true,
      onClick: () => {
        const data = dataList.getData()
        _this.$Modal.info({
          title: langData.base.appframe.showCase.dataContent,
          content: JSON.stringify(data)
        })
      }
    },
    {
      name: langData.base.appframe.showCase.obtain,
      selectBind: true,
      onClick: () => {
        const data = dataList.getColumnMeta('gender')
        _this.$Modal.info({
          title: langData.base.appframe.showCase.displayPopUp,
          content: JSON.stringify(data)
        })
      }
    }
  ])
}

const rowTemplate = (data, row) => {
  return (<div>
    <h4><a onClick={() => openPersonInfo(row)}>{row.name}</a><sub>{row.code}</sub></h4>
  </div>)
}

const render = () => {
  return (
      <div>
        <ListItem
            dataFormId="demo-CustomizeFilterBeanPersonList"
            dataReady={dataReady}
            formReady={formReady}
            // pageSize={20}
            // rowTemplate={rowTemplate}
            // closeSelection
            size={'small'}
            // hideAdBtn
        />
      </div>
  )
}

</script>
<style lang="">

</style>
