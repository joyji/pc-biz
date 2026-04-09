<!--
 * @Author: rhuang
 * @Date: 2022-04-21 17:42:26
 * @LastEditTime: 2022-04-22 14:36:22
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {Button, TextArea} from "@amix/components"

import {Teleport} from 'vue'
import {useAppStore} from '@/stores/app'

const store = useAppStore()

const _this = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean
})
const state = reactive({
  value: props.commonvalue || '',
  infeedback: false,
  readOnly: props.readOnly || props.param?.readOnly
})

_this.infoId = Math.uuid()
_this.preData = props.commonvalue || ''
_this.taskId = props.param.workflowTask.taskId
// const readOnly = computed(() => props?.readOnly ? props?.readOnly :
//     (props?.param?.workflowTask?.finishTime !== undefined && props?.param?.workflowTask?.finishTime !== null))

const parseUrl = () => {
  const hash = window.location.hash
  let paramStr = ''
  let param = {}
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]))
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {
    console.log(langData.base.appframe.common.browserParmException, e)
  }
  // this.page_id = param.__id;
  return param.__id
}
_this.id = parseUrl()

watch(() => props.commonvalue, (newCommonvalue, oldCommonvalue) => {
  if (newCommonvalue !== oldCommonvalue && newCommonvalue !== '') {
    state.value = newCommonvalue
  }
  store?.comDataChange(_this.infoId, newCommonvalue !== _this.preData)
})

onMounted(() => {
  const userId = _this.$cache.getUser().id
  _this.$rest.get(`/workflow/task/getWorkFlowComment/${_this.taskId}/${userId}`,undefined,undefined,'workflow').then(res => {
    if (res) {
      state.value = res.message
    }
  })
})
onUnmounted(() => {
  store?.comDataChange(_this.infoId, false)
})

const getComment = () => {
  return state.value
}

const handleTextChange = (value) => {
  state.value = value
  store?.comDataChange(_this.infoId, value !== _this.preData)
}

const saveComment = () => {
  const userId = _this.$cache.getUser().id

  const params = {
    taskId: _this.taskId,
    comment: state.value,
    userId
  }
  _this.$rest.post('/workflow/process/saveWorkFlowComment?_=1711444567947', {}, {
    data: _this.$utils.parseParam(params),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest'
    }
  }).then(res => {
    _this.$Message.success('意见保存成功')
  }).catch((err) => {
    _this.$Message.error(err.message)
  })
}

const render = () => {
  const style = props.processor === 'default'
      ? {height: '152px', marginLeft: '5px', border: 'none', outline: '4px solid #fff'}
      : {height: '77px', marginLeft: '5px'}
  const styles =
      {
        fontSize: '13px',
        height: '20px',
        paddingLeft: '127px',
        marginTop: '-3px',
        resize: 'none',
        backgroundColor: '#fff',
        border: '0px'
      }
  return (
      !props.histTaskResourceMode ? 
        <div style={{paddingRight: '10px'}}>
         
          <TextArea
              style={state.readOnly ? styles : style}
              disabled={state.readOnly}
              readOnly={state.readOnly}
              signcomment={true}
              rows={props.processor !== 'default' ? 8 : 3}
              onChange={handleTextChange}
              placeholder={state.readOnly && state.value === '' ? '--' : langData.base.appframe.common.pleaseFillInComments}
              value={state.value}
              valuePrefix={state.readOnly ? props.header : ' '}
          />
        </div> : null
  )
}
defineExpose({
  getComment
})
</script>
<style lang=''>

</style>
