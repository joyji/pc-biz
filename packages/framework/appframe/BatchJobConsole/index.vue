<template>
  <component :is='_renderBatchJobConsole'></component>
</template>

<script lang="jsx" setup>
import {Cron, Popconfirm, DataTable} from "@amix/components"
import {FormOutlined} from '@ant-design/icons-vue'
import numeral from 'numeral'
import config from '../../src/lib/config.js'
import BatchJobExecutionDetail from './BatchJobExecutionDetail'


let _this  = getCurrentInstance().proxy

const state = reactive({
  dataSource: [],
  filterData: [],
  updateValue: null,
  synchronizeParam: '',
  selectedItem: {}
})

let baseURL = `${config.baseUrl}`
let realAddress = ''
if ((/(?:)/).test(baseURL)) {
  realAddress = baseURL.substring(8) // HTTPS
  _this.wsURL = `wss://${realAddress}/batch/websocket`
} else if ((/^http:/).test(baseURL)) {
  realAddress = baseURL.substring(7) // HTTP
  _this.wsURL = `ws://${realAddress}/batch/websocket`
} else {
  if (baseURL.startsWith('/')) baseURL = baseURL.substring(1)
  const hostname = location.hostname
  const port = location.port
  const protocol = (/^https:/).test(location.protocol) ? 'wss' : 'ws'
  if (port) {
    realAddress = `${protocol}://${hostname}:${port}/${baseURL}`
  } else {
    realAddress = `${protocol}://${hostname}/${baseURL}`
  }
  _this.wsURL = `${realAddress}/batch/websocket`
}

_this.ws = null

onMounted(() => {
  refresh()
  _this.ws = new WebSocket(_this.wsURL)
  const ws = _this.ws
  ws.onopen = () => {
    console.log('Connection open ...')
    // ws.send("Hello WebSockets!");
  }
  ws.onmessage = (evt) => {
    console.log('onmessage response ...')
    const retText = evt.data
    if (!retText) return
    const ret = JSON.parse(retText)
    if (!ret) return

    if (ret.type === 'timerList') { // 直接取数据列表
      state.dataSource = ret.body
    } else if (ret.type === 'switchEnable') { // 启用停用的处理
      state.dataSource = ret.body
    } else if (ret.type === 'beforeJob') { // 启用停用的处理
      state.dataSource = ret.body
    } else if (ret.type === 'afterJob') { // 启用停用的处理
      state.dataSource = ret.body
    }

    // 收到消息后，去除页面遮罩
    _this.$closeLoading()
  }
})
onBeforeUnmount(() => {
  _this.ws.close()
})

const refresh = () => {
  _this.$rest.get('/batch/timers')
      .then((data) => {
        state.dataSource = data
        state.filterData = data
        _this.$closeLoading()
      })
}
const synchronize = () => {
  _this.$rest.post('/batch/jobs/register/synchronize/')
      .then(() => {
        refresh()
      })
      .catch((error) => {
        console.error(error)
        _this.$Notify.error(langData.base.appframe.BatchJobConsole.synchronizationFailed)
      })
}
const filter = () => {
  const inputElement = document.querySelector('.ant-input-affix .ant-input')
  const str = inputElement.value
  if (str.length === 0) {
    refresh()
  }
  state.dataSource = state.filterData.filter(item =>
      item.timerName.indexOf(str) !== -1 || item.timerKey.indexOf(str) !== -1)
}
const start = (data) => {
  _this.$rest.post(`/batch/jobs/start/${data.timerKey}`)
      .then(() => {
        refresh()
      })
      .catch((error) => {
        console.error(error)
        _this.$Notify.error(langData.base.appframe.BatchJobConsole.startFailed)
      })
}
const stop = (data) => {
  _this.$rest.post(`/batch/jobs/stop/${data.timerKey}`)
      .then(() => {
        refresh()
      })
      .catch((error) => {
        console.error(error)
        _this.$Notify.error(langData.base.appframe.BatchJobConsole.stopFailed)
      })
}
const enable = (data) => {
  _this.$rest.post(`/batch/jobs/enable/${data.timerKey}`)
      .then(() => {
        refresh()
      })
}
const disable = (data) => {
  _this.$rest.post(`/batch/jobs/disable/${data.timerKey}`)
      .then(() => {
        refresh()
      })
}

const enableAll = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.BatchJobConsole.confirmEnable,
    content: langData.base.appframe.BatchJobConsole.confirmEnableAll,
    onOk: () => {
      _this.$rest.post('/batch/jobs/enableAll').then(() => {
        refresh()
      })
    },
    onCancel: () => {

    }
  })
}

const disableAll = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.BatchJobConsole.confirmDisable,
    content: langData.base.appframe.BatchJobConsole.confirmDisableAll,
    onOk: () => {
      _this.$rest.post('/batch/jobs/disableAll').then(() => {
        refresh()
      })
    },
    onCancel: () => {
    }
  })
}

const handleStatus = (value, flag) => {
  _this.$openLoading(langData.base.appframe.BatchJobConsole.processing)

  if (flag) {
    start(value)
  } else {
    stop(value)
  }
}

const handleEnable = (item) => {
  _this.$openLoading(langData.base.appframe.BatchJobConsole.processing)

  if (item.timerStatus === '1') {
    disable(item)
  } else {
    enable(item)
  }
}
const preventBubble = (e) => {
  e && e.stopPropagation()
}
const handleModal = (expr) => {
  state.updateValue = {
    jobName: '',
    cronExpr: expr
  }
}
const customizeModal = (data) => {
  _this.$openModal(<div style={{height: '600px'}}><Cron expr={data.cronExpr} onChange={handleModal}/></div>, {
    defaultButton: true,
    title: <div><Icon type='infocirlce'/>&nbsp;<span
        style={{fontSize: '14px'}}>Cron{langData.base.appframe.BatchJobConsole.expression}</span></div>,
    onOk:
        (modal) => {
          _this.$rest.post('/batch/jobs/update-cronexpr', {}, {
            data: _this.$utils.param({...state.updateValue, jobName: data.timerKey}, true),
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
              'X-Requested-With': 'XMLHttpRequest'
            }
          }).then(() => {
            refresh()
          })
          modal.close()
        }
  })
}
const handleConfirm = (value, flag, btn) => {
  console.log('handleConfirm', value, flag, btn)
  btn ? handleStatus(value, flag) : handleEnable(value, flag)
}
const viewJobExecutionParams = (voList) => {
  const row = voList.getSelectedRow()
  _this.$openModal(
      <div style={{height: 600, width: 800}}>
        <DataTable
            dataFormId="system-BatchJobExecutionParamsList"
            params={{jobExecutionId: row.jobExecutionId}}
            nowrap={true}
            formReady={(table) => {
              voList = table
            }}
        />
      </div>
      , {
        title: langData.base.appframe.BatchJobConsole.jobParameterList,
        defaultButton: true,
        onOk(modal) {
          const row = voList.getSelectedRow()
          _this.$Message.info(row.name)
          modal.close()
        },
        onCancel(a, b) {
        }
      })
}

const viewJobExecutionStep = (voList) => {
  const row = voList.getSelectedRow()
  _this.$openModal(
      <div style={{height: 600, width: 800}}>
        <DataTable
            dataFormId="system-BatchStepExecutionList"
            params={{jobExecutionId: row.jobExecutionId}}
            formReady={(table) => {
              voList = table
            }}
            nowrap={true}
        />
      </div>
      , {
        title: langData.base.appframe.BatchJobConsole.jobStepList,
        defaultButton: true,
        onOk(modal) {
          const row = voList.getSelectedRow()
          _this.$Message.info(row.name)
          modal.close()
        },
        onCancel(a, b) {
        }
      })
}
const viewJobLog = () => {
  const row = _this.voList.getSelectedRow()
  console.log(`${row.jobInstanceId}-${row.jobName}`)
  _this.$flexTabs.open(`${row.jobInstanceId}]${langData.base.appframe.BatchJobConsole.jobLog}`, 'BatchJobConsole/JobLogDetail', {jobId: row.jobInstanceId})
}

const formReady = (voList) => {
  _this.voList = voList

  // 添加按钮
  voList.addButton([
    {
      name: langData.base.appframe.BatchJobConsole.checkJobDetails,
      selectBind: true,
      onClick: () => openDetail(voList)
    },
    {
      name: langData.base.appframe.BatchJobConsole.checkJobParameter,
      selectBind: true,
      onClick: () => viewJobExecutionParams(voList)
    },
    {
      name: langData.base.appframe.BatchJobConsole.checkJobStep,
      selectBind: true,
      onClick: () => viewJobExecutionStep(voList)
    },
    {
      name: langData.base.appframe.BatchJobConsole.checkTheJobLog,
      selectBind: true,
      onClick: () => viewJobLog()
    }
  ])
}

const synchronizeRight = (data) => {
  _this.voList.removeData()
  state.selectedItem = data
  state.synchronizeParam = data.timerKey
  state.dataSource = state.dataSource.map((item) => {
    if (data.timerKey === item.timerKey) {
      return {
        ...item,
        selected: 'selected'
      }
    }
    return {
      ...item,
      selected: ''
    }
  })
  // _this.voList.refresh();
}

const openDetail = () => {
  const row = _this.voList.getSelectedRow()
  const id = row.jobExecutionId ? row.jobExecutionId : null
  _this.$openModal(<BatchJobExecutionDetail
      params={{jobExecutionId: id}}
  />, {
    title: langData.base.appframe.BatchJobConsole.checkJobDetails,
    defaultButton: true,
    onOk: (a, b, c) => {
      b.addSave((errors) => {
        if (!errors) {
          a.n()
        }
        _this.voList.refresh()
        c.setLoading(false)
      })
    }
  })
}

const handleKeyPress = (e) => {
  if (e.charCode === 13) {
    filter()
  }
}

const _renderBatchJobConsole = () => {
  return (
      <div>
        <div class='batch-container'>
          <div class='batch-container-left'>
            <div class='batch-container-left-header'>
              <div style={{display: 'flex'}}>
                <Button onClick={synchronize}>{langData.base.appframe.BatchJobConsole.refresh}</Button>&nbsp;
                <Button onClick={enableAll}>{langData.base.appframe.BatchJobConsole.enableAll}</Button>&nbsp;
                <Button onClick={disableAll}>{langData.base.appframe.BatchJobConsole.disableAll}</Button>
              </div>
              <div class="ro-quick-container-box">
                <div class="ant-input-affix">
                  <input type="text" placeholder={'ID/' + langData.base.appframe.BatchJobConsole.name}
                         onKeyPress={(e) => handleKeyPress(e)} class='ant-input'/>
                  <div class="ant-input-suffix" onClick={filter}>
                    <i class='anticon anticon-search ro-quick-container-box-icon'/>
                    <Icon type='Icon-Form-Input-Search-Nomal'/>
                  </div>
                </div>
              </div>
            </div>
            <div class='batch-container-left-box'>
              <ul class='batch-container-left-box-ul'>
                {state.dataSource.map((item) => {
                  if (!item) return
                  // 这两个数字会用在模板上计算，因此要处理下
                  item.lastExecStartTime = item.lastExecStartTime || '                           '
                  item.lastExecTimeCost = item.lastExecTimeCost || 0
                  item.isRunning = item.isRunning || 'N'

                  const status = item.isRunning !== 'N'
                      ? {
                        icon: 'clockcircle',
                        text: langData.base.appframe.BatchJobConsole.running,
                        color: '#1890ff',
                        btnName: langData.base.appframe.BatchJobConsole.stop,
                        btnIcon: 'fa-stop-circle',
                        flag: false
                      }
                      : {
                        icon: 'fa-stop-circle',
                        text: langData.base.appframe.BatchJobConsole.ready,
                        color: '#f5b025',
                        btnName: langData.base.appframe.BatchJobConsole.start,
                        btnIcon: 'play-circle',
                        flag: true
                      }

                  const batchStatusMap = {
                    COMPLETED: [langData.base.appframe.BatchJobConsole.success, '#14D614', true],
                    STARTING: [langData.base.appframe.BatchJobConsole.booting, '#FF9900', false],
                    STARTED: [langData.base.appframe.BatchJobConsole.running, '#FF9900', false],
                    STOPPING: [langData.base.appframe.BatchJobConsole.closing, '#0000FF', false],
                    STOPPED: [langData.base.appframe.BatchJobConsole.stopped, '#0000FF', false],
                    FAILED: [langData.base.appframe.BatchJobConsole.failure, '#A52A2A', false],
                    ABANDONED: [langData.base.appframe.BatchJobConsole.abandoned, '#A52A2A', false],
                    UNKNOWN: [langData.base.appframe.BatchJobConsole.unknown, '#A52A2A', false]
                  }

                  const isSuccess = {
                    text: batchStatusMap[item.lastExecStatus || 'UNKNOWN'][0],
                    color: batchStatusMap[item.lastExecStatus || 'UNKNOWN'][1],
                    flag: batchStatusMap[item.lastExecStatus || 'UNKNOWN'][2]
                  }

                  return (
                      <li
                          key={item.timerKey}
                          class={`batch-container-left-box-ul-li batch-container-left-box-ul-li${item.selected}`}
                          onClick={() => synchronizeRight(item)}
                      >
                        <div class='batch-container-left-box-ul-li-left'>
                          <div class='batch-container-left-box-ul-li-left-top'>
                                                    <span
                                                        class='batch-container-left-box-ul-li-left-top-text'>{item.timerName}</span>
                            <span
                                class='batch-container-left-box-ul-li-left-top-key'>({item.timerKey})</span>
                          </div>
                          <div class='batch-container-left-box-ul-li-left-bottom'>
                            <div class='batch-container-left-box-ul-li-left-bottom-main'>
                              <div
                                  class='batch-container-left-box-ul-li-left-bottom-main-timer'>
                                <div
                                    class="batch-container-left-box-ul-li-left-bottom-main-timer-header">
                                  <div
                                      class='batch-container-left-box-ul-li-left-bottom-main-timer-header-status'>
                                                                    <span><Icon style={{color: status.color}}
                                                                                type={status.icon}/>&nbsp;{status.text}</span>
                                  </div>
                                  <div
                                      class="batch-container-left-box-ul-li-left-bottom-main-timer-header-text">{item.cronExpr}</div>
                                </div>
                                <div className="batch-container-left-box-ul-li-left-bottom-main-timer-edit">
                                  <FormOutlined onClick={() => customizeModal(item)}/>
                                </div>
                              </div>
                              <div
                                  class='batch-container-left-box-ul-li-left-bottom-main-list'>
                                                            <span
                                                                class='batch-container-left-box-ul-li-left-bottom-main-list-block'>
                                                                <span
                                                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block-top'>{item.lastExecStartTime.substring(0, 19)}</span>
                                                                <span
                                                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block-bottom'>{langData.base.appframe.BatchJobConsole.finallyExecutionTime}</span>
                                                            </span>
                                <span
                                    class='batch-container-left-box-ul-li-left-bottom-main-list-line'/>
                                <span
                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block'>
                                                                <span
                                                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block-top'>{numeral(item.lastExecTimeCost / 1000).format('0.0')} s</span>
                                                                <span
                                                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block-bottom'>{langData.base.appframe.BatchJobConsole.lastExecutionStatus}</span>
                                                            </span>
                                <span
                                    class='batch-container-left-box-ul-li-left-bottom-main-list-line'/>
                                <span
                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block'>
                                                                <span
                                                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block-top'
                                                                    style={{color: isSuccess.color}}>{isSuccess.text}</span>
                                                                <span
                                                                    class='batch-container-left-box-ul-li-left-bottom-main-list-block-bottom'>{langData.base.appframe.BatchJobConsole.lastExecutionStatus}</span>
                                                            </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class='batch-container-left-box-ul-li-right' onClick={(e) => preventBubble(e)}>
                          <Popconfirm
                              title={status.flag ? langData.base.appframe.BatchJobConsole.confirmStart : langData.base.appframe.BatchJobConsole.confirmStop}
                              cancelText={langData.base.appframe.BatchJobConsole.cancel}
                              okText={langData.base.appframe.BatchJobConsole.ok} onClick={(e) => preventBubble(e)}
                              onConfirm={() => handleConfirm(item, status.flag, true)}>
                            <Icon type={status.btnIcon} style={{
                              color: '#e63f24',
                              fontSize: '24px',
                              display: item.timerStatus === '1' ? '' : 'none'
                            }} onClick={(e) => preventBubble(e)}/>
                          </Popconfirm>
                          <Popconfirm
                              title={item.timerStatus === '1' ? langData.base.appframe.BatchJobConsole.confirmDisable : langData.base.appframe.BatchJobConsole.confirmEnable}
                              cancelText={langData.base.appframe.BatchJobConsole.cancel}
                              okText={langData.base.appframe.BatchJobConsole.ok}
                              onConfirm={() => handleEnable(item)}
                              onClick={(e) => preventBubble(e)}
                          >
                            <Button
                                size='small'
                                onClick={(e) => preventBubble(e)}
                            >
                              {
                                item.timerStatus === '1'
                                    ? langData.base.appframe.BatchJobConsole.disable
                                    : langData.base.appframe.BatchJobConsole.enable
                              }
                            </Button>
                          </Popconfirm>
                        </div>
                      </li>
                  )
                })}
              </ul>
            </div>
            <div class='batch-container-left-tail'/>
          </div>
          <div class='batch-container-right'>
            {/* <br/> */}
            {/* <h3>&nbsp;&nbsp;{state.selectedItem.timerName}({state.selectedItem.timerKey})</h3> */}
            <DataTable
                dataFormId="system-BatchJobExecutionList"
                formReady={formReady}
                params={{jobName: state.synchronizeParam.length === 0 ? 'null' : state.synchronizeParam}}
            />
          </div>
        </div>
      </div>
  )
}

</script>
<style lang="less">
@import url('./style/index.less');
</style>
<style lang="css">
@import url('./index.css');
</style>

