<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Menu} from 'ant-design-vue'
import {assign} from 'min-dash'

const _createElement = (event, type, options = {}) => {
  const ElementFactory = window.bpmnInstances.elementFactory
  const create = window.bpmnInstances.modeler.get('create')
  const shape = ElementFactory.createShape(assign({type: `bpmn:${type}`}, options))
  if (options) {
    shape.businessObject.di.isExpanded = options.isExpanded
  }
  create.start(event, shape)
}
const _startTool = (event, type) => {
  if (type === 'handTool') {
    window.bpmnInstances.modeler.get('handTool').activateHand(event)
  }
  if (type === 'lassoTool') {
    window.bpmnInstances.modeler.get('lassoTool').activateSelection(event)
  }
  if (type === 'connectTool') {
    window.bpmnInstances.modeler.get('globalConnect').toggle(event)
  }
}
const render = () => {
  return (
      <>
        <Menu mode="inline" defaultSelectedKeys={['mail']}>
          <Menu.SubMenu key="menu-task" title="任务">
            <Menu.Item key="task"
                       onClick={(e) => _createElement(e.domEvent, 'Task')}
                       onMousedown={(e) => _createElement(e, 'Task')}
            >
              任务
            </Menu.Item>
            <Menu.Item key="userTask"
                       onClick={(e) => _createElement(e.domEvent, 'UserTask')}
                       onMousedown={(e) => _createElement(e, 'UserTask')}
            >
              用户任务
            </Menu.Item>
            <Menu.Item key="sendTask"
                       onClick={(e) => _createElement(e.domEvent, 'SendTask')}
                       onMousedown={(e) => _createElement(e, 'SendTask')}
            >
              发送任务
            </Menu.Item>
            <Menu.Item key="receiveTask"
                       onClick={(e) => _createElement(e.domEvent, 'ReceiveTask')}
                       onMousedown={(e) => _createElement(e, 'ReceiveTask')}
            >
              接收任务
            </Menu.Item>
            <Menu.Item key="scriptTask"
                       onClick={(e) => _createElement(e.domEvent, 'ScriptTask')}
                       onMousedown={(e) => _createElement(e, 'ScriptTask')}
            >
              脚本任务
            </Menu.Item>
            <Menu.Item key="serviceTask"
                       onClick={(e) => _createElement(e.domEvent, 'ServiceTask')}
                       onMousedown={(e) => _createElement(e, 'ServiceTask')}
            >
              服务任务
            </Menu.Item>
          </Menu.SubMenu>
          <Menu.SubMenu key="menu-gateway" title="网关">
            <Menu.Item key="gateway"
                       onClick={(e) => _createElement(e.domEvent, 'Gateway')}
                       onMousedown={(e) => _createElement(e, 'Gateway')}
            >
              网关
            </Menu.Item>
            <Menu.Item key="exclusiveGateway"
                       onClick={(e) => _createElement(e.domEvent, 'ExclusiveGateway')}
                       onMousedown={(e) => _createElement(e, 'ExclusiveGateway')}
            >
              互斥网关
            </Menu.Item>
            <Menu.Item key="parallelGateway"
                       onClick={(e) => _createElement(e.domEvent, 'ParallelGateway')}
                       onMousedown={(e) => _createElement(e, 'ParallelGateway')}
            >
              并行网关
            </Menu.Item>
            <Menu.Item key="inclusiveGateway"
                       onClick={(e) => _createElement(e.domEvent, 'InclusiveGateway')}
                       onMousedown={(e) => _createElement(e, 'InclusiveGateway')}
            >
              相容网关
            </Menu.Item>
            <Menu.Item key="complexGateway"
                       onClick={(e) => _createElement(e.domEvent, 'ComplexGateway')}
                       onMousedown={(e) => _createElement(e, 'ComplexGateway')}
            >
              复杂网关
            </Menu.Item>
            <Menu.Item key="eventBasedGateway"
                       onClick={(e) => _createElement(e.domEvent, 'EventBasedGateway')}
                       onMousedown={(e) => _createElement(e, 'EventBasedGateway')}
            >
              事件网关
            </Menu.Item>
          </Menu.SubMenu>
          <Menu.SubMenu key="menu-event" title="事件">
            <Menu.Item key="start"
                       onClick={(e) => _createElement(e.domEvent, 'StartEvent')}
                       onMousedown={(e) => _createElement(e, 'StartEvent')}
            >
              开始
            </Menu.Item>
            <Menu.Item key="end"
                       onClick={(e) => _createElement(e.domEvent, 'EndEvent')}
                       onMousedown={(e) => _createElement(e, 'EndEvent')}
            >
              结束
            </Menu.Item>
            <Menu.Item key="boundary"
                       onClick={(e) => _createElement(e.domEvent, 'BoundaryEvent')}
                       onMousedown={(e) => _createElement(e, 'BoundaryEvent')}
            >
              边界
            </Menu.Item>
          </Menu.SubMenu>
          <Menu.SubMenu key="menu-tool" title="工具">
            <Menu.Item key="handTool"
                       onClick={(e) => _startTool(e.domEvent, 'handTool')}
                       onMousedown={(e) => _startTool(e, 'handTool')}
            >
              手型工具
            </Menu.Item>
            <Menu.Item key="lassoTool"
                       onClick={(e) => _startTool(e.domEvent, 'lassoTool')}
                       onMousedown={(e) => _startTool(e, 'lassoTool')}
            >
              框选工具
            </Menu.Item>
            <Menu.Item key="connectTool"
                       onClick={(e) => _startTool(e.domEvent, 'connectTool')}
                       onMousedown={(e) => _startTool(e, 'connectTool')}
            >
              连线工具
            </Menu.Item>
          </Menu.SubMenu>
        </Menu>
      </>
  )
}
</script>
