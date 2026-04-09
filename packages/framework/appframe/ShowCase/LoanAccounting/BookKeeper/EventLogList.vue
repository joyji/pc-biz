<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:21:25
 * @LastEditTime: 2023-12-07 18:32:59
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: EventLogList
-->
<template>
  <component :is="_renderEventLogList"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const state = reactive({
  eventParamDisplayType: 'none',
  eventId: null
})
const eventFormReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('eventName', (text, record, i) => {
    return (<a onClick={() => openFiscEventInfo(record)}>{text}</a>)
  })
}

const openFiscEvent = (eventDef, title) => {
  _this.$openModal(<FiscEventInfo eventDef={eventDef}/>, {
    title,
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.fiscEventSave((err, value) => {
        if (!err) {
          modal.close()
          tableRefresh && tableRefresh()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel(a, b) {
    }
  })
}

const openFiscEventInfo = () => {
  const dataList = _this.voList.getData()
  openFiscEvent(dataList[0].eventId, langData.base.appframe.showCase.eventDetailAccount)
}

const openFiscEventSummary = () => {
  openFiscEvent(null, langData.base.appframe.showCase.addAccountingEvent)
}

const deleteFiscEvent = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({

    title: langData.base.appframe.showCase.deleteConfirm,

    content: langData.base.appframe.showCase.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const eventEntryFormReady = (voList) => {
  _this.eventEntryVoList = voList
}

const deleteFiscEventEntry = () => {
  const selectedRows = _this.eventEntryVoList.getSelectedRows()
  _this.$Modal.confirm({

    title: langData.base.appframe.showCase.deleteConfirm,

    content: langData.base.appframe.showCase.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.eventEntryVoList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const openFiscEventEntrySummary = () => {
  openFiscEventEntry(undefined, langData.base.appframe.showCase.addJournalEntry)
}

const openFiscEventEntryInfo = () => {
  const dataList = _this.eventEntryVoList.getData()
  openFiscEventEntry(dataList[0].eventEntryDef, langData.base.appframe.showCase.journalEntryDetail)
}

const openFiscEventEntry = (eventEntryDef, title) => {
  _this.$openModal(<FiscEventEntryInfo eventDef={state.eventId} eventEntryDef={eventEntryDef}/>, {
    title,
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.fiscEventEntrySave((err, value) => {
        if (!err) {
          modal.close()
          entryTableRefresh && entryTableRefresh()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel(a, b) {
    }
  })
}

const eventParamFormReady = (voList) => {
  _this.eventParamVoList = voList
}

const saveFiscEventParam = () => {
  const dataList = _this.eventParamVoList.getData().map(item => {
    return {
      ...item,
      eventId: state.eventId
    }
  })

  _this.eventParamVoList.saveData(dataList)
      .then(() => {
        _this.$Message.success(langData.base.appframe.showCase.saveSuccess)
        paramTableRefresh && paramTableRefresh()
      })
}

const addFiscEventParam = () => {
  _this.eventParamVoList.addRow([{eventId: state.eventId}])
}

const deleteFiscEventParam = () => {
  const selectedRows = _this.eventParamVoList.getSelectedRows()
  _this.$Modal.confirm({

    title: langData.base.appframe.showCase.deleteConfirm,

    content: langData.base.appframe.showCase.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.eventParamVoList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const entryTableRefresh = () => {
  _this.eventEntryVoList.refresh()
}

const paramTableRefresh = () => {
  _this.eventParamVoList.refresh()
}

const eventSelectRow = (key, rows) => {
  if (rows.length > 0 && rows[0].eventId !== null) {
    state.eventId = rows[0].eventId
    state.eventParamDisplayType = ''
  } else {
    state.eventId = null
    state.eventParamDisplayType = 'none'
  }
}

const _renderEventLogList = () => {
  return (
      <div>
        <Row>
          <Col span={12}>
            <DataTable
                dataFormId="demo-EventLogList"
                formReady={eventFormReady}
                onSelectRow={eventSelectRow}
            />
          </Col>

          <Col span={12}>
            <Row>
              <div style={{display: state.eventParamDisplayType}}>
                <DataTable
                    dataFormId="demo-EventParamList"
                    formReady={_this.eventParamFormReady}
                    params={{eventId: state.eventId}}
                    showPagination={false}
                    pageSize={999}
                />
              </div>
            </Row>
            <Row>
              <div style={{display: state.eventParamDisplayType}}>
                <DataTable
                    dataFormId="demo-EventEntryList"
                    formReady={_this.eventEntryFormReady}
                    params={{eventId: state.eventId}}
                    showPagination={false}
                    pageSize={999}
                />
              </div>
            </Row>
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="">

</style>
