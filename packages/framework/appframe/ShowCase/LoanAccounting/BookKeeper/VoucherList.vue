<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:54:44
 * @LastEditTime: 2023-12-07 18:33:08
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: VoucherList
-->
<template>
  <component :is="_renderVoucherList"/>
</template>
<script lang="jsx" setup>
import {Fieldset} from "@amix/components"
import VoucherInfo from './VoucherInfo'
import VoucherEntryInfo from './VoucherEntryInfo'
import VoucherAssistInfo from './VoucherAssistInfo'


let _this  = getCurrentInstance().proxy
const state = reactive({
  entryDisplayType: 'none',
  assistDisplayType: 'none',
  voucherId: null,
  voucherEntryId: null

})
_this.bookCode = props.param ? props.param.bookCode : ''
const voucherFormReady = (voList) => {
  _this.voucherVoList = voList
  _this.voucherVoList.addButton([{

    name: langData.base.appframe.showCase.detail,
    type: 'primary',
    selectBind: true,
    onClick: openVoucherInfo
  }])
  _this.voucherVoList.setColumnTemplate('wordNo', (text, record, index) => {
    if (record.voucherWord && record.voucherNo) {
      return (`${record.voucherWord}-${record.voucherNo}`)
    }
  })
}

const openVoucherInfo = () => {
  const row = _this.voucherVoList.getSelectedRows()[0]
  _this.$openModal(<VoucherInfo voucherId={row.voucherId} refresh={tableRefresh}/>, {

    title: langData.base.appframe.showCase.certificateDetail,
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.voucherEntryInfoSave((err, value) => {
        if (!err) {
          modal.close()
          voucherTableRefresh && voucherTableRefresh()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel(a, b) {
    }
  })
}

const entryFormReady = (voList) => {
  _this.entryVoList = voList
  _this.entryVoList.addButton([{
    name: langData.base.appframe.showCase.detail,
    type: 'primary',
    selectBind: true,
    onClick: openVoucherEntryInfo
  }])
  _this.entryVoList.setColumnTemplate('subject', (text, record, index) => {
    if (record.assistName) {
      return (`${record.entryName}--${record.assistName}`)
    } else {
      return (`${record.entryName}`)
    }
  })
}

const openVoucherEntryInfo = () => {
  const row = _this.entryVoList.getSelectedRows()[0]
  _this.$openModal(<VoucherEntryInfo voucherEntryId={row.voucherEntryId}/>, {

    title: langData.base.appframe.showCase.certificateCourseDetails,
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.voucherEntryInfoSave((err, value) => {
        if (!err) {
          modal.close()
          voucherEntryTableRefresh && voucherEntryTableRefresh()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel(a, b) {
    }
  })
}

const assistFormReady = (voList) => {
  _this.assistVoList = voList
  _this.assistVoList.addButton([{

    name: langData.base.appframe.showCase.detail,
    type: 'primary',
    selectBind: true,
    onClick: openVoucherAssistInfo
  }])
}

const openVoucherAssistInfo = () => {
  const row = _this.assistVoList.getSelectedRows()[0]
  _this.$openModal(<VoucherAssistInfo entryAssistId={row.entryAssistId}/>, {

    title: langData.base.appframe.showCase.proofAuxiliaryDetail,
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.voucherAssistInfoSave((err, value) => {
        if (!err) {
          modal.close()
          voucherAssistTableRefresh && voucherAssistTableRefresh()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel(a, b) {
    }
  })
}

const voucherTableRefresh = () => {
  _this.voucherVoList.refresh()
}

const voucherEntryTableRefresh = () => {
  _this.entryVoList.refresh()
}

const voucherAssistTableRefresh = () => {
  _this.assistVoList.refresh()
}

const voucherSelectRow = (key, rows) => {
  if (rows.length > 0) {
    state.voucherId = rows[0].voucherId
    state.entryDisplayType = ''
  } else {
    state.voucherId = null
    state.entryDisplayType = 'none'
    state.assistDisplayType = 'none'
  }
}

const entrySelectRow = (key, rows) => {
  if (rows.length > 0) {
    state.voucherEntryId = rows[0].voucherEntryId
    state.assistDisplayType = ''
  } else {
    state.voucherEntryId = null
    state.assistDisplayType = 'none'
  }
}

const _renderVoucherList = () => {
  return (
      <div>
        <Row>
          <Col span={13}>
            <DataTable
                dataFormId="demo-VoucherList"
                formReady={voucherFormReady}
                params={{bookCode: _this.bookCode}}
                onSelectRow={voucherSelectRow}
            />

          </Col>
          <Col span={11}>
            <div style={{display: state.entryDisplayType}}>

              <Fieldset legend={langData.base.appframe.showCase.subjects} toggle={true}>
                <DataTable
                    dataFormId="demo-VoucherEntryList"
                    formReady={entryFormReady}
                    params={{voucherId: state.voucherId}}
                    showPagination={false}
                    pageSize={999}
                    onSelectRow={entrySelectRow}
                    nowrap
                />
              </Fieldset>
            </div>
            <div style={{display: state.assistDisplayType}}>

              <Fieldset legend={langData.base.appframe.showCase.assistAccounting} toggle={true}>
                <DataTable
                    dataFormId="demo-VoucherAssistList"
                    formReady={assistFormReady}
                    showPagination={false}
                    pageSize={999}
                    params={{voucherEntryId: state.voucherEntryId}}
                    nowrap
                />
              </Fieldset>
            </div>
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="">

</style>
