<template>
  <component :is="_renderTaxRateProfile"/>
</template>

<script lang="jsx" setup>
import TaxRateSummer from './TaxRateSummary'
import TaxRateInfo from './TaxRateInfo'

const {proxy} = getCurrentInstance()
const _this = proxy
const props = defineProps({})
const attrs = useAttrs()
const formReady = (voList) => {
  _this.voList = voList
  voList.addButton([
    {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: openTaxRateSummary
    }, /* {
                name: '详情',
                type: 'primary',
                icon: 'Icon-Btn-Details',
                selectBind: true,
                onClick: openTaxRateInfo
            }, */{
      name: '删除',
      danger: true,
      icon: 'Icon-Btn-Delete1',
      selectBind: deleteFlag,
      onClick: rodelete
    }, {
      name: '关联项目',
      type: 'primary',
      selectBind: relativeFlag,
      onClick: relativeContract
    }
  ])
  _this.voList.setColumnTemplate('taxRateType', (text, record, i) => {
    return (
        <a onClick={() => openTaxRateInfo(record)}>{text}</a>
    )
  })
}

const deleteFlag = () => {
  const row = _this.voList.getSelectedRow()
  return row && row.status !== '2'
}

const relativeFlag = () => {
  const row = _this.voList.getSelectedRow()
  return row && row.status !== '2'
}

/**
 * 打开新增税务维护面板
 */
const openTaxRateSummary = () => {
  _this.$openModal(<TaxRateSummer {...props} {...attrs}/>, {
    defaultButton: true,
    title: '新增税率维护',
    width: '34%',
    onOk: (modal, component, btn) => {
      component.summarySave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          btn.setLoading(false)
        }
      })
      tableRefresh()
    }
  })
}

/**
 * 关联合同
 */
const relativeContract = () => {
  const row = _this.voList.getSelectedRow()
  const {taxRateId, relativeTaxRateId = 'null', effectDate, status} = row
  _this.$openModal(<DataTable dataFormId="configuration-TaxRateAndProject"
                              selectionType={status === '0' || status === '1' ? 'single' : 'multiple'}
                              params={{taxRateId, relativeTaxRateId}}/>, {
    defaultButton: true,
    title: '关联项目',
    onOk: (modal, component, btn) => {
      if (status === '0' || status === '1') {
        modal.close()
      } else {
        const instance = component.instance
        const rows = instance.getSelectedRows()
        rows.forEach(item => {
          item.relTaxRateId = taxRateId
          item.effectDate = effectDate
        })
        instance.saveData(rows).then((err) => {
          if (!err) {
            modal.close()
          } else {
            btn.setLoading(false)
          }
        })
      }
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const rodelete = () => {
  const selectedRow = _this.voList.getSelectedRow()
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      _this.voList.deleteRow(selectedRow)
    }
  })
}

/**
 * 置为无效
 */
const makeInvalid = () => {
  const selectedRow = _this.voList.getSelectedRow()
  _this.voList.invoke('changeStatus', selectedRow)
      .then(() => {
        _this.$Message.success('已置为无效！')
      }).catch((err) => {
    _this.$Message.error(err)
  })
  tableRefresh()
}

/**
 * 打开税务维护详情面板
 */
const openTaxRateInfo = (selectedRow) => {
  const {taxRateId, status} = selectedRow
  _this.$openModal(<TaxRateInfo taxId={taxRateId} refresh={tableRefresh}/>, {
    defaultButton: true,
    title: '税率维护详情',
    width: '30%',
    readOnly: status === '0' || status === '1',
    onOk: (modal, component, btn) => {
      component.summarySave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          btn.setLoading(false)
        }
      })
      tableRefresh()
    }
  })
}

const _renderTaxRateProfile = () => {
  return (
      <DataTable
          dataFormId="configuration-TaxRateList"
          formReady={formReady}
      />
  )
}

</script>
<style lang="less">

</style>
