<!--
 * @Author: rhuang
 * @Date: 2022-05-07 14:23:11
 * @LastEditTime: 2023-12-08 10:42:35
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: LiteWorkflow
-->
<template>
  <component :is='_renderLiteWorkflow'></component>
</template>

<script lang="jsx" setup>
import {Form, Input, Select, TextArea} from "@amix/components"
import {cache} from '@amix/tools'


const {getUser} = cache
let _this  = getCurrentInstance().proxy
const Option = Select.Option
const props = defineProps({
  form: Object,
  param: Object,
  refresh: Function,
})
const state = reactive({
  expr: [getUser().name, '->'],
  exprID: [getUser().id, '->'],
  applySate: false,
  selecteData: []
})
const formState = reactive({
  expr: null,
  summary: null,
  select: null
})
const rulesRef = reactive({
  expr: [{
    required: true,
    message: langData.base.appframe.system.pleaseSelectProcessExpression
  }],
  summary: [{
    required: true,
    message: langData.base.appframe.system.pleaseEnterTheProcessDescription
  }]
})
const useForm = Form.useForm
const {
  resetFields,
  validate,
  validateInfos
} = useForm(formState, rulesRef, {
  onValidate: (...args) => {}
})

onMounted(() => {
  formState.expr = getUser().name.replace(/\s+/g, '') + '->'
  _this.$rest.get('/workflow/liteFlow/liteForm/').then(res => {
    console.log(res)
    state.selecteData = res
  }).catch(e => {
    _this.$Modal.error({
      title: langData.base.appframe.system.getDataFailed,
      content: e.message
    })
  })
})

const _selectRow = (keys, rows) => {
  _this.rows = rows
}

const openMyModal = (value, num) => {
  _this.$openModal(<DataTable dataFormId={value} onSelectRow={_selectRow}/>, {
    onOk: (modal) => {
      const ids = _this.rows.map((item) => num ? item.id : item.roleId)
      const names = _this.rows.map((item) => num ? item.name : item.name)
      const itemValue = formState.expr || ''
      state.expr.push(names)
      if (num) {
        state.exprID.push(ids.join())
      } else {
        state.exprID.push('r:' + ids.join())
      }
      formState.expr = itemValue + names
      modal.close()
    },
    defaultButton: true,
    title: langData.base.appframe.system.chooserList
  })
}

const addOperator = (value) => {
  if (value !== '-') {
    state.expr.push(value)
    state.exprID.push(value)
    formState.expr = state.expr.join('')
  } else {
    state.expr.pop()
    state.exprID.pop()
    formState.expr = state.expr.join('')
  }
}

const validateLength = (rule, value, callback) => {
  switch (rule.field) {
    case 'expr':
      let result = value.split('->').slice(1)
      result = result[0].replace(/\s+/g, '')
      if (result === '') {
        return langData.base.appframe.system.pleaseSelectProcessExpression
      }
      break
    case 'summary':
      if (value === undefined) {
        return langData.base.appframe.system.pleaseEnterTheProcessDescription
      } else if (value && value.length > 50) {
        return langData.base.appframe.system.noMoreThan
      }
      break
  }
}

const handleSubmit = (e) => {
  e.preventDefault()
  validate().then((values) => {
    const params = {
      Expr: state.exprID.join(''),
      Summary: formState.summary,
      ProcDefKey: state.selecteData.filter(item => item.name === formState.select)[0]?.procDefKey || 'liteSimple',
      ObjectId: '001',
      ObjectType: 'objectType'
    }
    state.applySate = false
    _this.$rest.post('/workflow/liteFlow/start', {}, {
      data: _this.$utils.param(params, true),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
        .then(result => {
          if (result.latestTasks[0]) {
            _this.$flexTabs.open(langData.base.appframe.system.processExaminationAndApproval, 'System/Workflow/LiteflowTaskProcessor/LiteFlowCommit', {
              ...props,
              procId: result.procId,
              ProcDefKey: 'liteSimple',
              ObjectId: '001',
              ObjectType: 'objectType',
              result: result.latestTasks[0]
            })
          } else {
            _this.$Modal.error({
              title: langData.base.appframe.system.applyFailure,
              content: langData.base.appframe.system.applyForFailure
            })
            props.refresh(props.param.__id)
          }
        })
  }).catch(err => {
    console.log('error', err)
  })
}
const _renderLiteWorkflow = () => {
  const formItemLayout = {
    labelCol: {span: 6},
    wrapperCol: {span: 17, offset: 1}
  }
  return (
      <div class="liteApply-container">
        <div class="liteApply-container-text">
          <Form onSubmit={handleSubmit} ref={inst => _this.formRef = inst} modal={formState}>
            <FormItem
                {...formItemLayout}
                label='     '
                colon={false}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                height: '35px'
              }}>
                <div class="liteApply-container-button">
                  <span><Button type='primary'
                                onClick={() => openMyModal('workflow-WorkflowUsersList', 1)}>{langData.base.appframe.system.chooser}</Button></span>
                  <span><Button
                      onClick={() => openMyModal('workflow-WorkflowRoleList')}>{langData.base.appframe.system.chooseJobs}</Button></span>
                  <span><Icon type='roic-array' onClick={() => addOperator('->')}/></span>
                  <span><Icon type='roic-or' onClick={() => addOperator('|')}/></span>
                  <span><Icon type='roic-and' onClick={() => addOperator('&')}/></span>
                </div>
                <span class="liteApply-container-delete"><Icon type='arrow-left'
                                                               onClick={() => addOperator('-')}/></span>
              </div>
            </FormItem>
            <FormItem
                {...formItemLayout}
                label={langData.base.appframe.system.processExpression}
                {...validateInfos.expr}
            >
              <TextArea
                  name='expr'
                  value={formState.expr}
                  autoSize={true}
                  disabled={true}
              />
            </FormItem>
            <FormItem
                {...formItemLayout}
                label={langData.base.appframe.system.processIsBriefly}
                {...validateInfos.summary}
            >
              <Input
                  value={formState.summary}
                  onChange={e => formState.summary = e.target.value}
                  placeholder={langData.base.appframe.system.customer}
              />
            </FormItem>
            <FormItem
                {...formItemLayout}
                label={langData.base.appframe.system.selectBox}
            >
              <Select
                  value={formState.select}
                  options={state.selecteData.map(item => item.name)}
                  onChange={(value) => {
                    state.decimalMiss = (value !== 'Double')
                  }}
              />
            </FormItem>
            <FormItem
                {...formItemLayout}
                label=' '
                colon={false}
            >
              <div style={{textAlign: 'right'}}>
                <Button name='submit' disabled={state.applySate}
                        htmlType="submit">{langData.base.appframe.system.applyingFor}</Button>
              </div>
            </FormItem>
          </Form>
        </div>
      </div>
  )
}
</script>
<style lang='less'>
@import url('./style/index.less');
</style>
