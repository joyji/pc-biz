<!--
 * @Author: rhuang
 * @Date: 2022-04-07 15:36:12
 * @LastEditTime: 2023-12-07 18:28:58
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: AreaProcessor 未测试
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Collapse, Tooltip} from "@amix/components"
import TaskSelect from './TaskSelect'
import {listener} from "@amix/tools"

import EmbedBlock from '@/framework/embedblock'
import classnames from "classnames"

const {addBodyEventListener, removeBodyEventListener} = listener

let _this  = getCurrentInstance().proxy
const Panel = Collapse.Panel
const props = defineProps({
  navigationLeft: {
    type: Boolean,
    default: true
  },
  navigationRight: Boolean,
  layload: Boolean,
  resourceUrl: String,
  summaryUrl: String,
  feedbackStatusUrl: String,
  param: Object,
  showButtons: Boolean,
  ready: Function,
  linkClick: Function,
  reading: Boolean,
  getPageIds: Function,
  buttonClick: Function,
  summaryTemplate: Function || Object,
  readOnly: Boolean,
  offsetTop: Number,
  offsetLeft: Number,
  saveBtnPostion: {
    type: String,
    default: 'bottom'
  }
})
const state = reactive({
  spinning: true,
  toggle: null,
  foldStatus: false,
  isAnimation: false,
  resourceUrl: props.resourceUrl,
  summaryUrl: props.summaryUrl,
  feedbackStatusUrl: props.feedbackStatusUrl,
  param: props.param,
  buttons: [],
  links: [],
  fieldSets: [],
  desc: {},
  showButtons: false,
  expend: [],
  commonComment: [],
  commonprompts: 'init',
  commonvalue: ''
})
provide('navigationType', {
  navigationLeft: props.navigationLeft,
  navigationRight: props.navigationRight
})

const printCompose = inject('printCompose', {})

const instanceDom = ref(null);

_this.instance = {}
_this.rows = []
_this.WorkflowId = Math.uuid()
_this.id = Math.uuid()
onMounted(() => {
  _getTaskResource()
  addBodyEventListener(_this.id, mouseenter, 'mouseenter')
})
onUnmounted(() => {
  removeBodyEventListener(_this.id)
})
const _getTaskResource = () => {
  // 获取流程资源
  props.feedbackStatusUrl && _this.$rest.get(props.feedbackStatusUrl).then(res => {
    state.showButtons = res
  })
  Promise.all([_this.$rest.get(props.resourceUrl), _this.$rest.get(props.summaryUrl), _this.$rest.get('/workflow/resource/comment/list')]).then(res => {
    state.buttons = res[0] && res[0].button
    state.links = res[0] && res[0].link
    state.fieldSets = res[0] && res[0].fieldSet
    state.desc = res[1]
    state.spinning = false
    state.expend = getExpendKeys(res[0] && res[0].fieldSet)

    props.ready && props.ready({
      openSubmitDialog,
      getSubRegionComponent,
      asyncRun,
      updateFieldSets,
      getFieldSets,
      getLinks,
      updateLinks,
      _linkClick: (link) => _linkClick(link)
    })
  }).catch(e => {
    _this.$Modal.error({
      title: langData.base.appframe.common.getProcessDataFailed,
      content: e.message
    })
  })
}
const mouseenter = (e) => {
  const dom = instanceDom.value
  if (state.commonprompts !== 'init' && dom.compareDocumentPosition(e.target) !== 20) {
    state.commonprompts = 'stop'
  }
}
const getFieldSets = () => {
  return state.fieldSets
}
const updateFieldSets = (fieldSets) => {
  state.fieldSets = fieldSets
}
const getLinks = () => {
  return state.links
}
const updateLinks = (links) => {
  state.links = links
}
const asyncRun = (events = []) => {
  // 顺序执行方法，方法返回的必须是promise
  const asyncRunEvents = async () => {
    for (let i = 0; i < events.length; i++) {
      await events[i]()
    }
  }
  return asyncRunEvents()
}
const openSubmitDialog = (data, cb, title, flag) => {
  const selectionType = flag ? data.selectionType || 'single' : data.selectionType || 'multiple'
  // 打开弹出框
  if (data.dataFormId) {
    // 弹出列表
    _this.$openModal(
        <DataTable
            params={data.params}
            selectionType={selectionType}
            dataFormId={data.dataFormId}
            majorKey={data?.majorKey || 'id'}
            onSelectRow={_selectRow}/>, {
          onOk: (modal, c, btn) => {
            cb(modal, _this.rows, 'ok')
            if (_this.rows) {
              btn.setDisabled(false)
            }
          },
          defaultButton: true,
          title,
          onCancel: (modal) => cb(modal, _this.rows, 'cancel')
        })
  } else {
    // 弹出接口请求
    _this.$openModal(<TaskSelect onSelectRow={_selectRow} procInstId={data.procInstId} taskId={data.taskId}/>, {
      onOk: (modal) => cb(modal, _this.rows, 'ok'),
      defaultButton: true,
      title,
      onCancel: (modal) => cb(modal, _this.rows, 'cancel')
    })
  }
}
const _selectRow = (keys, rows) => {
  _this.rows = rows
}
const getSubRegionComponent = (id) => {
  return _this.instance[id]
}
const _fieldSetReady = (id, instance) => {
  _this.instance[id] = instance
}
const getExpendKeys = (value = []) => {
  return value.map(item => item.isExpanded === 'Y' && item.id).filter(pre => pre)
}
const _handleClick = () => {
  const toggleStatus = state.toggle
  state.toggle = toggleStatus === null ? true : !toggleStatus
  state.isAnimation = true
  setTimeout(() => {
    state.foldStatus = true
    state.isAnimation = false
  }, 320)
}
const _switchPanel = (value) => {
  state.expend = value
}
const _handleLeftIcon = () => {
  state.toggle = !state.toggle
  state.foldStatus = false
  state.isAnimation = true

  setTimeout(() => {
    state.isAnimation = false
  }, 400)
}
const _handleLinks = (link) => {
  const pageParam = JSON.parse(state.desc.workflowProc.pageParam)
  const tempParam = {
    ...state.param,
    workflowTask: {
      ...state.desc,
      workflowProc: {
        ...state.desc.workflowProc,
        pageParam: JSON.parse(state.desc.workflowProc.pageParam)
      }
    },
    pageParam: {...state.param, ...pageParam, readonly: link.right === 'Readonly'},
    readonly: link.right === 'Readonly'
  }
  const tempLink = (props.linkClick && props.linkClick(link, tempParam)) || link
  tempLink.action && _this.$flexTabs.open(tempLink.name, tempLink.action, tempParam.pageParam)
}
const _getSummaryTemplate = () => {
  // function or reactNode
  const {desc} = _this.state
  const {summaryTemplate} = props
  if (typeof props.summaryTemplate === 'function') {
    return props.summaryTemplate(state.desc)
  }
  return h(props.summaryTemplate, {summary: state.desc})
}
const _linkClick = (link) => {
  const pageParam = JSON.parse(state.desc.workflowProc.pageParam)
  const tempParam = {
    ...state.param,
    workflowTask: {
      ...state.desc,
      workflowProc: {
        ...state.desc.workflowProc,
        pageParam: JSON.parse(state.desc.workflowProc.pageParam)
      }
    },
    pageParam: {...state.param, ...pageParam, readonly: link.right === 'Readonly'},
    readonly: link.right === 'Readonly'
  }
  const tempLink = (props.linkClick && props.linkClick(link, tempParam)) || link
  tempLink.action && _this.$flexTabs.open(tempLink.name, tempLink.action, tempParam.pageParam)
}
const _buttonClick = (data, btn) => {
  const {workflowProc} = state.desc
  const printId = `print-${_this.WorkflowId}`
  props.buttonClick && props.buttonClick(data, {
    ...state.param,
    workflowTask: {
      ...state.desc,
      workflowProc: {
        ...state.desc.workflowProc,
        pageParam: JSON.parse(state.desc.workflowProc.pageParam)
      }
    },
    printId,
    component: _this,
    ...JSON.parse((workflowProc && workflowProc.pageParam) || '{}')
  }, btn)
}
const _handleMouseEnter = (e) => {
  e.stopPropagation()
  state.commonprompts = 'run'
}
const _handleMouseLeave = (e) => {
  e.stopPropagation()
  state.commonprompts = 'stop'
}
const getCommon = (value) => {
  state.commonvalue = value
  state.commonprompts = 'stop'
}
const render = () => {
  const classes_content = classnames({
    'areaworkflow-container-content': true,
    'areaworkflow-container-content-spread': state.foldStatus,
    'areaworkflow-container-content-active': state.isAnimation ? (state.toggle !== null ? state.toggle : false) : false,
    'areaworkflow-container-content-inactive': state.isAnimation ? (state.toggle !== null ? !state.toggle : false) : false
  })
  const classes_quickbox = classnames({
    'areaworkflow-container-quickbox': true,
    'areaworkflow-container-quickbox-fold': state.foldStatus,
    'areaworkflow-container-quickbox-active': state.isAnimation ? (state.toggle !== null ? state.toggle : false) : false,
    'areaworkflow-container-quickbox-inactive': state.isAnimation ? (state.toggle !== null ? !state.toggle : false) : false
  })
  const classes_quickbox_btncta = classnames({
    'areaworkflow-container-quickbox-btncta': true,
    'areaworkflow-container-quickbox-btncta-fold': state.foldStatus,
    'areaworkflow-container-quickbox-btncta-active': state.isAnimation ? (state.toggle !== null ? state.toggle : false) : false,
    'areaworkflow-container-quickbox-btncta-inactive': state.isAnimation ? (state.toggle !== null ? !state.toggle : false) : false
  })
  const classes_quickbox_fieldset = classnames({
    'areaworkflow-container-quickbox-fieldset': true,
    'areaworkflow-container-quickbox-fieldset-fold': state.foldStatus,
    'areaworkflow-container-quickbox-fieldset-active': state.isAnimation ? (state.toggle !== null ? state.toggle : false) : false,
    'areaworkflow-container-quickbox-fieldset-inactive': state.isAnimation ? (state.toggle !== null ? !state.toggle : false) : false
  })
  const classes_quickbox_submit = classnames({
    'areaworkflow-container-quickbox-submit': true,
    'areaworkflow-container-quickbox-submit-fold': state.foldStatus,
    'areaworkflow-container-quickbox-submit-active': state.isAnimation ? (state.toggle !== null ? state.toggle : false) : false,
    'areaworkflow-container-quickbox-submit-inactive': state.isAnimation ? (state.toggle !== null ? !state.toggle : false) : false
  })
  const leftIcon = state.toggle ? 'show' : 'hidden'
  const closeStyle = {border: '1px solid transparent'}
  const openStyle = {
    borderTop: 'transparent solid 1px',
    borderLeft: '#EAEAEA solid 1px',
    borderRight: '#EAEAEA solid 1px',
    borderBottom: '#EAEAEA solid 1px'
  }

  const tempButtons = state.showButtons
      ? [
        {
          id: 'WBSaveComment',
          icon: 'Icon-Btn-Edit',
          name: langData.base.appframe.common.feedback,
          action: 'TaskResolve.feedback(param)'
        },
        {
          id: 'WBViewFlowGraph',
          icon: 'Icon-Btn-Details',
          name: langData.base.appframe.common.checkProcess,
          action: 'TaskResolve.lookWorkflow(param)'
        }]
      : state.buttons
  const workflowBtns = tempButtons.filter(item => item.resourceLocation === 'R_Flow_Button')
  const printId = _this.WorkflowId
  const headerId = `workflow-container-content-header-${(printCompose.isPrint ? 'print-' : '') + printId}`
  const bodyId = `workflow-container-content-body-${(printCompose.isPrint ? 'print-' : '') + printId}`
  return (
      <Spin spinning={state.spinning}>
        <div class='areaworkflow-container'>
          <div class={classes_content}>
            <div class='areaworkflow-container-content-header'>
              <div class='areaworkflow-container-content-header-top'>
                <div class='areaworkflow-container-content-header-top-title'>
                  {state.desc.workflowProc && state.desc.workflowProc.summary}
                </div>
                {
                  props.summaryTemplate
                      ? _getSummaryTemplate()
                      : (
                          <div class='areaworkflow-container-content-header-top-info'>
                            <span>{langData.base.appframe.common.examineApprovalNo}{state.desc.workflowProc && state.desc.workflowProc.procId}</span>
                            <span>{langData.base.appframe.common.processInitiator}{state.desc.workflowProc && state.desc.workflowProc.sponsorName}
                              ({state.desc.workflowProc && state.desc.workflowProc.sponsor})</span>
                            <span>{langData.base.appframe.common.initTime}{state.desc.workflowProc && state.desc.workflowProc.startTime}</span>
                          </div>
                      )
                }
              </div>
              <div
                  class={`areaworkflow-container-content-header-bottom areaworkflow-container-content-header-bottom${props.saveBtnPostion}`}>
                <div style={{display: props.saveBtnPostion === 'top' ? 'inline-flex' : 'none'}}
                     class={`areaworkflow-container-content-header-bottom${props.saveBtnPostion}-btns`}>
                  {tempButtons.filter(item => item.id === 'WBTempSave_205_1' || item.id === 'WBSave_205_1').map(but => {
                    return <span
                        class={`areaworkflow-container-content-header-bottom${props.saveBtnPostion}-btns-item`}><Button
                        key={but.id}
                        icon={but.icon || ''}
                        disabled={(props.reading || props.readOnly)}
                        style={but.style}
                        onClick={(e, btn) => _buttonClick(but, btn)}>
                                        {but.name}
                                    </Button></span>
                  })}
                </div>
                <div class='areaworkflow-container-content-header-bottom-links'>
                  {
                    state.links.sort((a, b) => a.sortCode - b.sortCode).map((link, index) => {
                      return (
                          <span style={{paddingRight: '8px'}}>
                                                <a
                                                    key={link.id}
                                                    style={link.style}
                                                    onClick={() => _linkClick(link)}>
                                                    <Icon type={link.icon || ''}/>
                                                  {link.name}
                                                </a>
                                            </span>
                      )
                    })
                  }
                </div>
              </div>
            </div>
            <div class='areaworkflow-container-content-body' id={bodyId}>
              <Collapse
                  activeKey={printCompose.isPrint ? state.fieldSets.map(f => f.id) : state.expend}
                  style={{border: 0, background: '#ffffff'}}
                  onChange={_switchPanel}
                  isWorkflow
                  fieldSets={state.fieldSets}
                  navigationRight={props.navigationRight}
                  navigationLeft={props.navigationLeft}
                  offsetTop={props.offsetTop}
                  offsetLeft={props.offsetLeft}
              >
                {
                  state.fieldSets.filter(item => item.resourceLocation === 'L_Fieldset').sort((a, b) => a.sortCode - b.sortCode).map(fieldSet => {
                    const retStyle = state.expend.filter(item => item === fieldSet.id).length ? openStyle : closeStyle
                    return (
                        <Panel
                            blockId={fieldSet.id}
                            key={fieldSet.id}
                            header={fieldSet.name}
                            style={{
                              ...retStyle,
                              marginBottom: '12px',
                              borderTopLeftRadius: '8px',
                              borderBottomLeftRadius: '8px',
                              background: '#fafafa'
                            }}
                        >
                          <EmbedBlock
                              {...props}
                              readOnly={fieldSet.right === 'Readonly' || props.reading}
                              icon={fieldSet.icon || ''}
                              style={fieldSet.style}
                              getSubRegionComponent={getSubRegionComponent}
                              url={fieldSet.action}
                              param={{
                                ...state.param,
                                ...JSON.parse((state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'),
                                workflowTask: state.desc
                              }}
                              ready={(instance) => _fieldSetReady(fieldSet.id, instance)}
                          />
                        </Panel>
                    )
                  })
                }
              </Collapse>
            </div>
            <span style={{display: props.saveBtnPostion === 'top' ? 'none' : 'inline-block'}}
                  class='areaworkflow-container-content-savebtn'>
                        {
                          !(props.reading && props.readOnly) && tempButtons.filter(item => (item.resourceLocation === 'L_Button')).map(item => {
                            return <span key={item.id} onClick={() => _buttonClick(item)}
                                         class='areaworkflow-container-content-savebtn-done'>
                                    <Tooltip title={item.name}><Icon
                                        class='areaworkflow-container-content-savebtn-done-icon'
                                        type={item.icon || 'Icon-Btn-Save-3'}/></Tooltip>
                                </span>
                          })
                        }
                    </span>
          </div>
          <div class={classes_quickbox}>
            <Icon class={`areaworkflow-container-quickbox-rightIcon${leftIcon}`} type="fa-angle-double-right"
                  onClick={_handleClick}>{langData.base.appframe.common.examineApprove}</Icon>
            <div class={classes_quickbox_btncta} style={{display: workflowBtns.length > 0 ? '' : 'none'}}>
              {
                !(props.reading || props.readOnly)
                    ? workflowBtns.sort((a, b) => a.sortCode - b.sortCode).map((but) => {
                      return (
                          <span
                              key={but.id}
                              class={'areaworkflow-container-quickbox-btncta-item'}
                              onClick={() => _buttonClick(but)}>
                                            <span class={'areaworkflow-container-quickbox-btncta-item-icon'}><Icon
                                                type={but.icon || ''}/></span>
                                            <span
                                                class={'areaworkflow-container-quickbox-btncta-item-text'}>{but.name}</span>
                                        </span>
                      )
                    })
                    : workflowBtns.filter(fit => fit.id === 'WBViewFlowGraph').sort((a, b) => a.sortCode - b.sortCode).map((but) => {
                      return (
                          <span
                              key={but.id}
                              class={'areaworkflow-container-quickbox-btncta-item'}
                              onClick={() => _buttonClick(but)}>
                                            <span class={'areaworkflow-container-quickbox-btncta-item-icon'}><Icon
                                                style={but.style} type={but.icon || ''}/></span>
                                            <span
                                                class={'areaworkflow-container-quickbox-btncta-item-text'}>{but.name}</span>
                                        </span>
                      )
                    })
              }
            </div>
            <div class={classes_quickbox_fieldset}>
              {
                state.fieldSets.filter(item => item.resourceLocation === 'R_Sign_Fieldset').sort((a, b) => a.sortCode - b.sortCode).map(fieldSet => {
                  return (
                      <div key={fieldSet.id} class={'areaworkflow-container-quickbox-fieldset-collapse'}>
                                        <span class={'areaworkflow-container-quickbox-fieldset-collapse-text'}
                                              style={{display: fieldSet.id === 'SRSignComment' ? '' : 'none'}}>
                                            <span ref={instanceDom} onMouseenter={(e) => _handleMouseEnter(e)}
                                                  onMouseLeave={(e) => _handleMouseLeave(e)}
                                                  class={'areaworkflow-container-quickbox-fieldset-collapse-text-title'}>
                                                {langData.base.appframe.common.phrase}
                                              <span
                                                  style={{display: state.commonComment.length > 0 ? '' : 'none'}}
                                                  class={`areaworkflow-container-quickbox-fieldset-collapse-text-title-list areaworkflow-container-quickbox-fieldset-collapse-text-title-list${state.commonprompts}`}>
                                                    {state.commonComment.map(item => <span key={item.id}
                                                                                           onClick={() => getCommon(item.commonComment)}>{item.commonComment}</span>)}
                                                </span>
                                            </span>
                                        </span>
                        <EmbedBlock
                            {...props}
                            readOnly={fieldSet.right === 'Readonly' || props.reading}
                            icon={fieldSet.icon || ''}
                            style={fieldSet.style}
                            getSubRegionComponent={getSubRegionComponent}
                            url={fieldSet.action}
                            commonvalue={state.commonvalue}
                            param={{
                              ...state.param,
                              ...JSON.parse((state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'),
                              workflowTask: state.desc
                            }}
                            ready={(instance) => _fieldSetReady(fieldSet.id, instance)}
                        />
                      </div>
                  )
                })
              }
            </div>
            <div class={classes_quickbox_submit}>
              {tempButtons.filter(item => item.resourceLocation === 'R_Sign_Button').map(but => {
                return <Button
                    key={but.id}
                    icon={but.icon || ''}
                    disabled={(props.reading || props.readOnly)}
                    style={but.style}
                    onClick={(e, btn) => _buttonClick(but, btn)}>
                  {but.name}
                </Button>
              })}
            </div>
          </div>
          <Icon
              onClick={_handleLeftIcon}
              class={`areaworkflow-container-leftIcon${leftIcon}`}
              type="fa-angle-double-left"
          />
        </div>
      </Spin>
  )
}
</script>
<style lang="less">
@import url('./style/area.less');
</style>
