<template>
  <component :is="_renderInterestRateProfile"/>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import AddInterestRateInfo from './AddInterestRateInfo'
import InterestRateInfo from './InterestRateInfo'
import LPRAddInterestRateInfo from './LPRAddInterestRateInfo'
import LPRInterestRateInfo from './LPRInterestRateInfo'


let _this  = getCurrentInstance().proxy
const state = reactive({
  rateType: 'PBOCLoan'
})

/**
 * 表格源数据（表头信息）加载完成后，调用
 * @param voList
 */
const formReady = (voList) => {
  _this.voList = voList
  voList.addButton([{
    name: '更新',
    title: '全量同步利率信息',
    type: 'primary',
    onClick: update
  }])
  // _this.voList.addButton([{
  //   name: '新增',
  //   title: '新增一条',
  //   type: 'primary',
  //   icon: 'Icon-Btn-Add-2',
  //   onClick: add
  // }, /* {
  //           name: '详情',
  //           title: '查看或者修改',
  //           type: 'primary',
  //           icon: 'Icon-Btn-Details',
  //           selectBind: true,
  //           onClick: view
  //       }, */ {
  //   name: '删除',
  //   title: '删除一条记录',
  //   danger: true,
  //   icon: 'Icon-Btn-Delete1',
  //   selectBind: true,
  //   onClick: rodelete
  // }])
  // _this.voList.setColumnTemplate('termCode', (text, record, i) => {
  //   return (
  //       <a onClick={() => view(record)}>{text}</a>
  //   )
  // })
}

const update = () => {
  _this.$Message.info('开发中...');
}

/**
 * 新增
 */
const add = () => {

    _this.$openModal(<LPRAddInterestRateInfo/>, {
      defaultButton: true,
      title: '新增利率维护',
      width: '40%',
      rateType: state.rateType,
      onOk: (modal, component, btn) => {
        component.save((err, values) => {
          if (!err) {
            modal.close()
            tableRefresh && tableRefresh()
          } else {
            btn.setLoading(false)
          }
        })
      }
    })

}

const tableRefresh = () => {
  _this.voList.refresh && _this.voList.refresh()
}
/**
 * 详情
 */
const view = (record) => {
  const {id, status} = record
  if (state.rateType === 'PBOCLoan') {
    _this.$openModal(<InterestRateInfo/>, {
      defaultButton: true,
      title: '利率维护详情',
      width: '30%',
      id,
      readOnly: status === '0' || status === '1',
      onOk: (modal, component, btn) => {
        component.save((err, values) => {
          if (!err) {
            modal.close()
            tableRefresh && tableRefresh()
          } else {
            btn.setLoading(false)
          }
        })
      }
    })
  } else {
    _this.$openModal(<LPRInterestRateInfo/>, {
      defaultButton: true,
      title: '利率维护详情',
      width: '30%',
      id,
      readOnly: status === '0' || status === '1',
      onOk: (modal, component, btn) => {
        component.save((err, values) => {
          if (!err) {
            modal.close()
            tableRefresh && tableRefresh()
          } else {
            btn.setLoading(false)
          }
        })
      }
    })
  }
}

/**
 * 删除
 */
const rodelete = () => {
  const selectedRow = _this.voList.getSelectedRow()
  const {status} = selectedRow
  if (status === '0' || status === '1') {
    _this.$Message.error('状态为已生效或者已失效的数据不允许删除')
    return
  }
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      _this.voList.deleteRow(selectedRow)
      tableRefresh && tableRefresh()
    }
  })
}


const _renderInterestRateProfile = () => {
  return (
      <DataTable
          dataFormId="configuration-LPRInterestRateList"
          params={{rateType: 'LPR'}}
          formReady={formReady}
      />
  )
}
</script>
<style lang="less">

</style>
