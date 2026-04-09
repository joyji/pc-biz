<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Form, Input, Select} from 'ant-design-vue'


let _this  = getCurrentInstance().proxy

const {Option} = Select

const props = defineProps({
  businessObject: Object,
  modelKey: String
})

const state = reactive({
  flowConditionForm: {}
})

const formState = reactive({})

_this.preExpression = ''
_this.vars = []

watch(() => props.businessObject.id, (newId, oldId) => {
  if (oldId !== newId) {
    _this.preExpression = ''
    _resetFlowCondition()
  }
})

onMounted(() => {
  _resetFlowCondition()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
})

const _getReqData = () => {
  const {modelKey} = props
  const matchData = (formState.body || '').match(/\$\{(.*)\}/)
  _this.currentData = (matchData?.[1] || '').replace(/\'/g, '')
  if (!_this.currentData.includes('(')) {
    _this.currentData = '(' + _this.currentData + ')'
  }
  formState.body = _this.currentData
  _this.$rest.get(`/dataform/data/list/workflow-WorkflowParamsList/procDefKey=${modelKey};bomId=null/1=1/0-10`)
      .then(res => {
        const dataList = res.body.dataList
        _this.vars = []
        dataList.forEach(item => {
          _this.vars.push({
            key: item.name,
            value: item.value,
            type: item.type
          })
        })
        _renderExpressionMap(_this.currentData)
      }).catch(err => console.log(err))
}

const _resetFlowCondition = () => {
  let flowConditionForm
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.bpmnElementSource = _this.bpmnElement.source
  _this.bpmnElementSourceRef = _this.bpmnElement.businessObject.sourceRef
  if (_this.bpmnElementSourceRef && _this.bpmnElementSourceRef.default && _this.bpmnElementSourceRef.default.id === _this.bpmnElement.id) {
    // 默认
    flowConditionForm = {type: 'default'}
    formState.type = 'default'
  } else if (!_this.bpmnElement.businessObject.conditionExpression) {
    // 普通
    flowConditionForm = {type: 'normal'}
    formState.type = 'normal'
  } else {
    // 带条件
    const conditionExpression = _this.bpmnElement.businessObject.conditionExpression
    flowConditionForm = {...conditionExpression, type: 'condition'}
    Object.keys(flowConditionForm).forEach((key) => {
      formState[key] = flowConditionForm[key]
    })
    _getReqData()
  }
  state.flowConditionForm = flowConditionForm
}

const _updateFlowType = (flowType) => {
  const flowConditionForm = _this.$utils.cloneDeep(state.flowConditionForm)
  flowConditionForm.type = flowType
  // 正常条件类
  if (flowType === 'condition') {
    _this.flowConditionRef = window.bpmnInstances.moddle.create('bpmn:FormalExpression')
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      conditionExpression: _this.flowConditionRef
    })
    state.flowConditionForm = flowConditionForm
    _getReqData()
    return
  }
  // 默认路径
  if (flowType === 'default') {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
      conditionExpression: null
    })
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElementSource, {
      default: _this.bpmnElement
    })
    return state.flowConditionForm = flowConditionForm
  }
  // 正常路径，如果来源节点的默认路径是当前连线时，清除父元素的默认路径配置
  if (_this.bpmnElementSourceRef.default && _this.bpmnElementSourceRef.default.id === _this.bpmnElement.id) {
    window.bpmnInstances.modeling.updateProperties(_this.bpmnElementSource, {
      default: null
    })
  }
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    conditionExpression: null
  })
  state.flowConditionForm = flowConditionForm
}

const _handleExpValue = () => {
  const value = formState.body
  _updateFlowCondition(value)
}

const _updateFlowCondition = (body) => {
  if (!body.match(/\$\{(.*)\}/)) {
    body = '${' + body + '}'
  }
  const condition = window.bpmnInstances.moddle.create('bpmn:FormalExpression', {body})
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {conditionExpression: condition})
}

const _renderExpressionMap = (value) => {
  // 数组的顺序不可调整 会影响表达式的解析 value可以是任意值
  const operators = [
    {key: '>=', value: '>='},
    {key: '<=', value: '<='},
    {key: '>', value: '>'},
    {key: '===', value: '==='},
    {key: '<', value: '<'},
    {key: '&&', value: '&&'},
    {key: '||', value: '||'}
  ]
  const vars = _this.vars
  const expCtn = _this.expCtn
  const container = _this.container
  if (value !== _this.preExpression) {
    _this.preExpression = value

    function showDropMenu(event) {
      const parentElement = event.target.parentElement
      const menu = parentElement.querySelector('.dropdown-menu')
      if (menu) {
        menu.style.display = 'block'
      }
    }

    function hiddenDropMenu(event) {
      const target = event.target
      setTimeout(function () {
        const parentElement = target.parentElement
        const menu = parentElement.querySelector('.dropdown-menu')
        if (menu) {
          menu.style.display = 'none'
        }
      }, 200)
    }

    function menuClick(event) {
      const ulDom = event.target.parentElement.parentElement
      ulDom.style.display = 'none'
      const name = event.target.parentElement.getAttribute('class')
      if (name.includes('expression')) {
        const newItem = createExpressionItem()
        const parent = ulDom.parentElement.parentElement
        parent.insertBefore(newItem, ulDom.parentElement)
        parent.removeChild(ulDom.parentElement)
        renderSvgLine()
        addEvent()
      } else {
        const input = ulDom.parentElement.querySelector('input')
        // input.value = event.target.innerText;
        input.value = event.target.dataset.value
      }
    }

    function createSvg(pointers) {
      // 分析坐标点 创建svg path
      const d = 'M' + pointers[0].x + ' ' + pointers[0].y + 'Q' + pointers[1].x + ',' + pointers[0].y + ' ' + pointers[1].x + ',' + pointers[1].y
      const svg = container.querySelector('#line-svg')
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', d)
      path.setAttribute('stroke', '#ccc')
      path.setAttribute('stroke-width', '1.5px')
      path.setAttribute('fill', 'none')
      svg.appendChild(path)
    }

    function createSimpleSelect() {
      let selectStr = '<div class="item-select"><select>'
      operators.forEach(function (o) {
        selectStr += '<option value ="' + o.key + '">' + o.key + '</option>'
      })
      selectStr += '</select><i class="fa fa-minus item-icon" aria-hidden="true" title="移除当前表达式"></i></div>'
      return selectStr
    }

    function createSelectInput(index) {
      const readonly = index === 0 ? 'readonly' : ''
      let spanStr = '<span><input ' + readonly + ' type="text">'
      let optionStr = '<ul class="dropdown-menu" role="menu" aria-labelledby="dropdownMenu">'
      vars.forEach(function (v) {
        const dataValue = v.value.replace(/>/g, '&#62;').replace(/</g, '&#60;')
        optionStr += '<li class="dropdown-menu-item"><a data-value=' + dataValue + '>' + v.key + '</a></li>'
      })
      optionStr += '<li class="divider"></li><li class="dropdown-menu-item expression"><a>表达式</a></li></ul>'
      spanStr += optionStr
      spanStr += '</span>'
      return spanStr
    }

    function removeExpressionItem(event) {
      const oldDom = event.target.parentElement.parentElement
      const index = Array.from(oldDom.parentElement.children).findIndex(function (c) {
        return c === oldDom
      })
      const newDomStr = createSelectInput(index - 1)
      const tempDom = document.createElement('span')
      tempDom.innerHTML = newDomStr
      const parentDom = oldDom.parentElement
      parentDom.replaceChild(tempDom.children[0], oldDom)
      renderSvgLine()
      addEvent()
    }

    function createExpressionItem() {
      // 包含三个下拉框
      // 1.创建可输可选下拉框
      const itemDom = document.createElement('div')
      itemDom.setAttribute('class', 'item')
      const selectLeft = createSelectInput(0)
      const selectRight = createSelectInput(1)
      const simpleSelect = createSimpleSelect()
      itemDom.innerHTML = simpleSelect + selectLeft + selectRight
      return itemDom
    }

    function renderExpressionItem(data) {
      // (b>(222>((12312>c)>b)))
      const itemDom = createExpressionItem()
      const children = itemDom.children
      // 调整操作符的顺序
      const tempData = data[1]
      data[1] = data[0]
      data[0] = tempData
      data.forEach(function (d, index) {
        if (d.children) {
          // 重新插入新的节点
          const childDom = renderExpressionItem(d.children)
          itemDom.replaceChild(childDom, children[index])
        } else {
          const valueDom = children[index].querySelector('input') || children[index].querySelector('select')
          valueDom.value = d.value || ''
        }
      })
      return itemDom
    }

    function renderExpression(str) {
      // 获取表达式内容
      let leftLength = 0
      let rightLength = 0
      let start = -1
      let end = -1
      const dataArray = []
      let lastData = ''
      let opt = ''
      // 1.去除前后括号
      const tempData = str.replace(/^\(|\)$/g, '')
      if (tempData === '') {
        return [{value: ''}, {value: '>='}, {value: ''}]
      }
      if (!tempData.includes('(')) {
        const index = operators.findIndex(function (opt) {
          return tempData.includes(opt.key)
        })
        const newData = tempData.split(operators[index].key)
        return [{value: newData[0]}, {value: operators[index].key}, {value: newData[1]}]
      }
      const data = tempData.split('')
      data.forEach(function (d, index) {
        if (d === '(') {
          if (start === -1) {
            start = index
          }
          leftLength += 1
        } else if (d === ')') {
          rightLength += 1
          if (leftLength === rightLength) {
            end = index
            dataArray.push({
              value: data.slice(start, end + 1).join(''),
              children: renderExpression(data.slice(start, end + 1).join(''))
            })
            if (dataArray.length === 2) {
              // 数组插入操作符
              dataArray.splice(1, 0, {value: lastData})
            }
            if ((dataArray.length === 1) && (start > 0)) {
              // 插入操作符
              opt = operators.filter(function (p) {
                return lastData.endsWith(p.key)
              })[0]
              dataArray.unshift({value: lastData.split(opt.key)[0]}, {value: opt.key})
            }
            start = -1
          }
        } else if (start === -1) {
          lastData += d
          if ((dataArray.length === 1) && ((index + 1) === data.length)) {
            // 插入操作符
            opt = operators.filter(function (p) {
              return lastData.startsWith(p.key)
            })[0]
            dataArray.push({value: opt.key}, {value: lastData.split(opt.key)[1]})
          }
        }
      })
      return dataArray
    }

    function renderSvgLine() {
      // 清除所有的路径
      const svg = container.querySelector('#line-svg')
      if (svg) {
        svg.innerHTML = ''
      }
      const items = container.querySelectorAll('.item')
      const svgRect = svg.getBoundingClientRect()
      const offsetX = svgRect.left
      const offsetY = svgRect.top
      Array.from(items).forEach(function (i) {
        const children = i.children
        const select = children[0].querySelector('select')
        const selectRect = select.getBoundingClientRect()
        const startPointer = {x: selectRect.left, y: selectRect.top + selectRect.height / 2}
        const startPointer1 = {x: selectRect.left + selectRect.width, y: selectRect.top + selectRect.height / 2}
        const itemRect = children[1].getBoundingClientRect()
        const itemRect2 = children[2].getBoundingClientRect()
        const endPointer = {x: itemRect.left + itemRect.width / 2, y: itemRect.top + 10}
        const endPointer2 = {x: itemRect2.left + itemRect2.width / 2, y: itemRect2.top + 10}
        createSvg([startPointer, endPointer].map(function (p) {
          return {x: p.x - offsetX, y: p.y - offsetY}
        }))
        createSvg([startPointer1, endPointer2].map(function (p) {
          return {x: p.x - offsetX, y: p.y - offsetY}
        }))
      })
    }

    function addEvent() {
      const icons = container.querySelectorAll('.item-icon');
      (Array.from(icons) || []).forEach(function (i) {
        i.onclick = removeExpressionItem
      })
      const inputs = container.querySelectorAll('input');
      (Array.from(inputs) || []).forEach(function (i) {
        i.onfocus = showDropMenu
        i.onblur = hiddenDropMenu
      })
      const menus = container.querySelectorAll('.dropdown-menu-item');
      (Array.from(menus) || []).forEach(function (i) {
        i.onclick = menuClick
      })
    }
    // 解析表达式
    const renderData = renderExpression(_this.currentData)
    // 绘制表达式节点
    expCtn.appendChild(renderExpressionItem(renderData))
    // 删除多余的节点
    if (expCtn.childNodes.length > 1) {
      expCtn.removeChild(expCtn.childNodes[0])
    }
    // 绘制连接线
    renderSvgLine()
    // 隐藏第一个删除图标
    const firstIcon = expCtn.querySelector('.item-icon')
    if (firstIcon) {
      firstIcon.style.display = 'none'
    }
    // 增加事件监听
    addEvent()
    window.onresize = function () {
      renderSvgLine()
    }
  }
}

const _getExpression = () => {
  const value = _getValue()
  formState.body = value
  _handleExpValue()
}

const _getValueByDom = (dom) => {
  const dataArray = []
  const domArray = (Array.from(dom.children) || [])
  if (domArray.length > 1) {
    const tempDom = domArray[0]
    domArray[0] = domArray[1]
    domArray[1] = tempDom
  }
  domArray.forEach((c, index) => {
    if (c.getAttribute('class') === 'item') {
      dataArray[index] = '(' + _getValueByDom(c) + ')'
    } else {
      const input = c.querySelector('input') || c.querySelector('select')
      dataArray[index] = (input && input.value) || ''
    }
  })
  // 判断是否是字符串
  const tempVar = _this.vars.filter(function (v) {
    return v.key === dataArray[0] && v.type === 'string'
  })[0]
  // 并且第二个不能是变量
  const tempVar2 = _this.vars.filter(function (v) {
    return v.key === dataArray[2]
  })[0]
  // 并且第二个不能是表达式
  if (tempVar && !tempVar2 && !dataArray[2].includes('(')) {
    dataArray[2] = "'" + dataArray[2] + "'"
  }
  return dataArray.join('')
}

const _getValue = () => {
  return _getValueByDom(_this.expCtn)
}

const render = () => {
  const {prefix = 'ro'} = props
  const {flowConditionForm} = state
  return (
      <div class={`${prefix}-flow-condition`}>
        <Form
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            size="small"
        >
          <FormItem name="type" label="流转类型">
            <Select onChange={_updateFlowType} value={formState.type}>
              <Option value="normal">普通流转路径</Option>
              <Option value="default">默认流转路径</Option>
              <Option value="condition">条件流转路径</Option>
            </Select>
          </FormItem>
          {
            flowConditionForm.type === 'condition'
                ? <div id="expressionItemContainer" ref={inst => _this.container = inst}>
                  <FormItem name="body" label="表达式内容">
                    <Input onBlur={_handleExpValue} onChange={_handleExpValue} value={formState.body}/>
                  </FormItem>
                  <Button type="primary" onClick={_getExpression}>获取表达式内容</Button>
                  <svg id="line-svg"></svg>
                  <div id="expressionItemContainer" ref={inst => _this.expCtn = inst}></div>
                </div>
                : null
          }
        </Form>
      </div>
  )
}

</script>
