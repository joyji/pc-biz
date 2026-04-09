<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Collapse} from 'ant-design-vue'
import ElementBaseInfo from './base/ElementBaseInfo'
import {
  AppstoreOutlined,
  BellOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FormOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
  NotificationOutlined,
  PlusCircleOutlined,
  SettingOutlined,
  ShareAltOutlined
} from '@ant-design/icons-vue'
import Log from '../Log'
import ElementListener from './listeners/ElementListener'
import ElementMultiInstance from './multi-instance/ElementMultiInstance'
import UserTaskListener from './listeners/UserTaskListener'
import FlowConditions from './flow/FlowConditions'
import ProcessResource from './process/ProcessResource'
import ProcessParam from './process/ProcessParam'
import ExtendFunc from './extend/ExtendFunc'
import TaskAssign from './task/TaskAssign'
import ProcessConfig from './process/ProcessConfig'
import GatewayCfg from './gateway/GatewayCfg'
import TimerEventCfg from './timer/TimerEventCfg'

const {Panel} = Collapse

const props = defineProps({
  modeler: Object,
  param: Object
})

const state = reactive({
  panelVisible: false,
  elementId: null
})

const _this = getCurrentInstance().proxy

_this.currentModeler = null

watch(() => props.modeler, (newModeler, oldModeler) => {
  if (!oldModeler && newModeler) {
    initModels(props.modeler)
    !state.panelVisible && (state.panelVisible = true)
  }
})

onBeforeUnmount(() => {
  window.bpmnInstances = null
})

const initModels = (modeler) => {
  // 初始化 modeler 以及其他 moddle
  _this.currentModeler = modeler
  window.bpmnInstances = {
    modeler: _this.currentModeler,
    modeling: _this.currentModeler.get('modeling'),
    moddle: _this.currentModeler.get('moddle'),
    eventBus: _this.currentModeler.get('eventBus'),
    bpmnFactory: _this.currentModeler.get('bpmnFactory'),
    elementFactory: _this.currentModeler.get('elementFactory'),
    elementRegistry: _this.currentModeler.get('elementRegistry'),
    replace: _this.currentModeler.get('replace'),
    selection: _this.currentModeler.get('selection')
  }
  getActiveElement()
}

const getActiveElement = () => {
  // 初始第一个选中元素 bpmn:Process
  initFormOnChanged(null)
  _this.currentModeler.on('import.done', e => {
    initFormOnChanged(null)
  })
  // 监听选择事件，修改当前激活的元素以及表单
  _this.currentModeler.on('selection.changed', ({newSelection}) => {
    initFormOnChanged(newSelection[0] || null)
  })
  _this.currentModeler.on('element.changed', ({element}) => {
    // 保证 修改 "默认流转路径" 类似需要修改多个元素的事件发生的时候，更新表单的元素与原选中元素不一致。
    if (element && element.id === _this.elementId) {
      initFormOnChanged(element)
    }
  })
}

// 初始化数据
const initFormOnChanged = (element) => {
  let activatedElement = element
  if (!activatedElement) {
    activatedElement =
        window.bpmnInstances.elementRegistry.find(el => el.type === 'bpmn:Process') ??
        window.bpmnInstances.elementRegistry.find(el => el.type === 'bpmn:Collaboration')
  }
  if (!activatedElement) return
  Log.printBack(`select element changed: id: ${activatedElement.id} , type: ${activatedElement.businessObject.$type}`)
  Log.prettyInfo('businessObject', activatedElement.businessObject)
  window.bpmnInstances.bpmnElement = activatedElement
  _this.bpmnElement = activatedElement
  _this.elementType = activatedElement.type.split(':')[1] || ''
  _this.elementBusinessObject = _this.$utils.cloneDeep(activatedElement.businessObject)
  _this.conditionFormVisible = !!(
      _this.elementType === 'SequenceFlow' &&
      activatedElement.source &&
      activatedElement.source.type.indexOf('StartEvent') === -1
  )
  _this.timerEventVisible = activatedElement.businessObject?.eventDefinitions &&
      activatedElement.businessObject?.eventDefinitions[0]?.$type === 'bpmn:TimerEventDefinition'
  _this.formVisible = _this.elementType === 'UserTask' || _this.elementType === 'StartEvent'
  _this.extendVisible = _this.elementType !== 'Process' && _this.elementType !== 'SequenceFlow' && !_this.elementType?.includes('Gateway')
  state.elementId = activatedElement.id
  state.panelVisible = true
}

const render = () => {
  const {panelVisible, elementId} = state
  const {modelKey, modelId} = props.param
  return (
      panelVisible
          ? <Collapse expandIconPosition='right'>
            <Panel header={<span><ExclamationCircleOutlined/>&nbsp;&nbsp;常规</span>} key="general">
              <ElementBaseInfo businessObject={_this.elementBusinessObject} id={elementId}/>
            </Panel>
            {/* {
                        _this.elementType === 'Process' ?
                            <Panel header={<span><MessageOutlined />&nbsp;&nbsp;消息与信号</span>} key="signal">
                               <SignalMessage id={_this.elementId}/>
                            </Panel>
                            : null
                    } */}
            {
              _this.conditionFormVisible
                  ? <Panel header={<span><Icon type="fa-send-o"/>&nbsp;&nbsp;流转条件</span>} key="flow">
                    <FlowConditions businessObject={_this.elementBusinessObject} modelKey={modelKey}/>
                  </Panel>
                  : null
            }
            {
              _this.elementType === 'Process'
                  ? <>
                    <Panel header={<span><AppstoreOutlined/>&nbsp;&nbsp;流程资源</span>} key="resource">
                      <ProcessResource id={elementId} modelKey={modelKey}/>
                    </Panel>
                    <Panel header={<span><MessageOutlined/>&nbsp;&nbsp;流程参数</span>} key="param">
                      <ProcessParam id={elementId} modelKey={modelKey}/>
                    </Panel>
                  </>
                  : null
            }
            {
              _this.formVisible
                  ? <Panel header={<span><FormOutlined/>&nbsp;&nbsp;流程资源配置</span>} key="form">
                    <ProcessConfig id={elementId} modelKey={modelKey}/>
                  </Panel>
                  : null
            }
            {
              _this.elementType?.indexOf('Task') !== -1
                  ? <Panel header={<span><SettingOutlined/>&nbsp;&nbsp;任务派遣</span>} key="task">
                    <TaskAssign id={elementId} type={_this.elementType} modeler={_this.currentModeler}/>
                  </Panel>
                  : null
            }
            {
              _this.elementType?.indexOf('Task') !== -1
                  ? <Panel header={<span><MenuUnfoldOutlined/>&nbsp;&nbsp;多实例</span>} key="multiInstance">
                    <ElementMultiInstance businessObject={_this.elementBusinessObject}/>
                  </Panel>
                  : null
            }
            <Panel header={<span><NotificationOutlined/>&nbsp;&nbsp;执行监听器</span>} key="listeners">
              <ElementListener id={elementId} type={_this.elementType}/>
            </Panel>
            {
              _this.elementType === 'UserTask'
                  ? <Panel header={<span><BellOutlined/>&nbsp;&nbsp;任务监听器</span>} key="taskListeners">
                    <UserTaskListener id={elementId} type={_this.elementType}/>
                  </Panel>
                  : null
            }
            {
              _this.elementType === 'InclusiveGateway'
                  ? <Panel header={<span><ShareAltOutlined/>&nbsp;&nbsp;路线</span>} key="taskListeners">
                    <GatewayCfg id={elementId} type={_this.elementType}/>
                  </Panel>
                  : null
            }
            {
              _this.timerEventVisible
                  ? <Panel header={<span><ClockCircleOutlined/>&nbsp;&nbsp;定时器</span>} key="timerEvent">
                    <TimerEventCfg id={elementId} type={_this.elementType}/>
                  </Panel>
                  : null
            }
            {
              _this.extendVisible
                  ? <Panel header={<span><PlusCircleOutlined/>&nbsp;&nbsp;扩展功能</span>} key="extension">
                    <ExtendFunc id={elementId} modeler={_this.currentModeler} businessObject={_this.elementBusinessObject}
                                modelKey={modelKey}/>
                  </Panel>
                  : null
            }
          </Collapse> : null

  )
}

</script>
