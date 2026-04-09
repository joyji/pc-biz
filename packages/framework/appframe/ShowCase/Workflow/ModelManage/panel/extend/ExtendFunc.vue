<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Button, Form, Input, Switch, Table} from 'ant-design-vue'
import {getBpmnPrefix} from '../../utils'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  id: String,
  modeler: Object,
  businessObject: Object,
  modelKey: String
})

const state = reactive({
  dataSource: []
})

const formState = reactive({})

_this.formRef = ref(null)
const __prefix = getBpmnPrefix()
_this.preExpression = ''
_this.vars = []
_this.columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id'
  },
  {
    title: '名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '允许退回',
    dataIndex: 'allowCheck',
    key: 'allowCheck',
    customRender: ({text, record, index}) => (
        <Switch
            checked={record.allowCheck}
            checkedChildren="是"
            unCheckedChildren="否"
            onChange={value => _handleChange('AllowBackNode', value, record, index)}
        />
    )
  }
]
_this.extendField = [`${__prefix}:Batchsubmit`, `${__prefix}:Skipcondition`, `${__prefix}:AllowBackNode`]
_this.data = []

watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    _initConfig()
  }
})

onMounted(() => {
  _initConfig()
})

onBeforeUnmount(() => {
  _this.bpmnElement = null
})

const _getData = async (isReset) => {
  const {modelKey} = props
  const {id} = props.businessObject
  const {xml} = await props.modeler.saveXML({format: true})
  const params = {
    xml
  }
  if (isReset) {
    // 自动审批条件
    _this.$rest.get(`/dataform/data/list/workflow-WorkflowParamsList/procDefKey=${modelKey};bomId=null/1=1/0-10`)
        .then(res => {
          const dataList = res.body.dataList
          dataList.forEach(item => {
            _this.vars.push({
              key: item.name,
              value: item.value,
              type: item.type
            })
          })
          _renderExpressionMap(_this.currentData)
        }).catch(err => console.log(err))
    // 退回限定
    _this.$rest.put(`/workflow/model/${id}/getBackNode`, {}, {
      data: _this.$utils.param(params, true),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
        .then(res => {
          _this.data = res
          _setData(res, isReset)
        })
        .catch(err => console.log(err))
  } else {
    _setData(_this.data)
  }
}

const _setData = (res, isReset) => {
  _this.customProperties.forEach(ex => {
    if (ex.$type === `${__prefix}:AllowBackNode`) {
      res.forEach(item => {
        if (ex.value === item.id) {
          _this.customPropertyList.set(`${ex.$type}${item.id}`, ex)
        }
      })
    } else {
      _this.customPropertyList.set(ex.$type, ex)
    }
  })
  const allowCheck = [..._this.customPropertyList]
      .filter(item => item[1].$type === `${__prefix}:AllowBackNode`).map(item => item[1].value)
  const dataSource = res.map(item => {
    Reflect.set(item, 'allowCheck', allowCheck.includes(item.id))
    return item
  })
  if (isReset) {
    const field = {
      Batchsubmit: undefined,
      AllowBackNode: undefined,
      Skipcondition: undefined
    }
    for (const item of _this.customPropertyList.values()) {
      Reflect.set(field, item.$type.split(':')[1], item.value)
    }
    _this.vars = []
    const matchData = (Reflect.get(field, 'Skipcondition') || '').match(/\$\{(.*)\}/)
    _this.currentData = (matchData?.[1] || '').replace(/\'/g, '')
    if (!_this.currentData.includes('(')) {
      _this.currentData = '(' + _this.currentData + ')'
    }
    Reflect.set(field, 'Skipcondition', _this.currentData)
    Object.keys(field).forEach((key) => {
      formState[key] = field[key]
    })
  }
  state.dataSource = dataSource
}

const _initConfig = async (isReset = true) => {
  _this.bpmnElement = window.bpmnInstances.bpmnElement
  _this.extensionList = []
  // 保存所有的 扩展属性字段
  _this.customPropertyList = new Map()
  _this.customProperties =
      _this.bpmnElement.businessObject?.extensionElements?.values?.filter(ex => {
        if (!_this.extendField.includes(ex.$type)) {
          _this.extensionList.push(ex)
        }
        return _this.extendField.includes(ex.$type)
      }) ?? []
  await _getData(isReset)
}

const _handleChange = (name, value, record, i) => {
  const dataSource = _this.$utils.cloneDeep(state.dataSource)
  let properties
  let key = `${__prefix}:${name}`
  formState[name] = value
  if (name === 'Skipcondition') {
    if (!value.match(/\$\{(.*)\}/)) {
      value = '${' + value + '}'
    }
  }
  if (name === 'AllowBackNode') {
    key = `${__prefix}:${name}${record.id}`
    if (!value) {
      _this.customPropertyList.delete(key)
      properties = [..._this.customPropertyList].map(item => item[1])
      _updateElementExtensions(properties)
      Reflect.set(dataSource[i], 'allowCheck', value)
      return state.dataSource = dataSource
    }
  }
  const item = _this.customPropertyList.get(key)
  if (item) {
    if (name === 'AlllowBackNode') {
      window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, item, {
        value: record.id,
        name: record.name
      })
      Reflect.set(dataSource[i], 'allowCheck', value)
      state.dataSource = dataSource
    } else {
      window.bpmnInstances.modeling.updateModdleProperties(_this.bpmnElement, item, {value})
    }
  } else {
    let newPropertyObject
    if (name === 'AllowBackNode') {
      newPropertyObject = window.bpmnInstances.moddle.create(`${__prefix}:${name}`, {
        value: record.id,
        name: record.name
      })
      value && _this.customPropertyList.set([`${__prefix}:${name}${record.id}`], newPropertyObject)
      Reflect.set(dataSource[i], 'allowCheck', value)
      state.dataSource = dataSource
    } else {
      newPropertyObject = window.bpmnInstances.moddle.create(`${__prefix}:${name}`, {value})
      _this.customPropertyList.set([`${__prefix}:${name}`], newPropertyObject)
    }
    properties = [..._this.customPropertyList].map(item => item[1])
    _updateElementExtensions(properties)
  }
  _initConfig(false)
}

const _updateElementExtensions = (properties) => {
  const extensions = window.bpmnInstances.moddle.create('bpmn:ExtensionElements', {
    values: _this.extensionList.concat(properties)
  })
  window.bpmnInstances.modeling.updateProperties(_this.bpmnElement, {
    extensionElements: extensions
  })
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
  formState.Skipcondition = value
  _handleChange('Skipcondition', value)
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
  const {dataSource} = state
  return (
      <div class={`${prefix}-extend-func`}>
        <Form
            ref={inst => _this.formRef = inst}
            labelCol={{
              span: 4
            }}
            wrapperCol={{
              span: 20
            }}
            size="small"
        >
          <FormItem name="Batchsubmit" label="是否批量审批" valuePropName='checked'>
            <Switch
                checkedChildren="是"
                unCheckedChildren="否"
                onChange={value => _handleChange('Batchsubmit', value)}
                checked={formState.Batchsubmit}
            />
          </FormItem>
          {/* <FormItem name="Skipcondition" label="自动审批条件">
                        <Input autoComplete='off' onBlur={e => _handleChange('Skipcondition', e.target.value)} value={formState.Skipcondition} />
                    </FormItem> */}
          <div id="expressionItemContainer" ref={inst => _this.container = inst}>
            <FormItem name="Skipcondition" label="自动审批条件">
              <Input autoComplete='off'
                     onBlur={e => _handleChange('Skipcondition', e.target.value)}
                     onChange={e => _handleChange('Skipcondition', e.target.value)}
                     value={formState.Skipcondition}
              />
            </FormItem>
            <Button type="primary" onClick={_getExpression}>获取表达式内容</Button>
            <svg id="line-svg"></svg>
            <div id="expressionItemContainer" ref={inst => _this.expCtn = inst}></div>
          </div>
          <FormItem name="AllowBackNode" label="退回限定" class='allowbacknode'>
            <Table
                size="small"
                bordered
                rowKey={record => Math.uuid()}
                columns={_this.columns}
                dataSource={dataSource}
                pagination={{hideOnSinglePage: true}}
            />
          </FormItem>
        </Form>
      </div>
  )
}

</script>
