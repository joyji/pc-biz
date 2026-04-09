<template>
  <component :is="_renderApprovalProcess" />
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import { Divider } from 'ant-design-vue'
import { get } from '../rest'
import { I18N } from "@amix/tools";
import { getComponentLangData } from '../../utils/lang';
const printCompose = inject('printCompose' || {})

const COMPONENT_NAME = 'RoApprovalProcess'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const approvalId = Math.uuid()
const props = defineProps({
  params: String,
})
const state = reactive({
  dataSource: [],
  params: props.params
})
watch(
  () => props.params,
  (newParams, oldParams) => {
    if (newParams && newParams !== oldParams) {
      Promise.all([
        get(`/workflow/query/procInstComments/${newParams}`,undefined,undefined,'workflow'),
        get('/dict/getDictByCode/WorkflowTaskStatus',undefined,undefined,'config')
      ]).then((data) => {
        let res = [data[0].data,data[1].data]
        state.dataSource = _replaceDict(res)
      })
    }
  }
)
onMounted(() => {
  if (printCompose?.addInstance) {
    printCompose.addInstance(approvalId);
  }
  if (state.params) {
    Promise.all([
      get(`/workflow/query/procInstComments/${state.params}`,undefined,undefined,'workflow'),
        get('/dict/getDictByCode/WorkflowTaskStatus',undefined,undefined,'config')

    ]).then((data) => {
      let res = [data[0].data,data[1].data]
      state.dataSource = _replaceDict(res)
      if (printCompose?.removeInstance) {
        printCompose.removeInstance(approvalId);
      }
    })
  }
})

const _replaceDict = (value) => {
  const approvalObj = value[0].taskStage || {}
  const reverseKeys = Object.keys(approvalObj).reverse()
  const preResult = reverseKeys
    .filter((sorted) => approvalObj[sorted].length > 0)
    .map((itemObj) => {
      const message = JSON.parse(itemObj)
      const divideGroup = approvalObj[itemObj].map((items, index) => {
        const temp = approvalObj[itemObj]
        if (items.type) {
          const dictValue = value[1].items.filter(
            (filItem) => filItem.code === items.type
          )
          if (I18N.lang === 'en' && dictValue[0] !== null) {
            dictValue[0].name = dictValue[0].code
          }
          return {
            ...items,
            typeDesc: dictValue[0] && dictValue[0].name,
            assignee:
              (temp[index + 1] && temp[index + 1].userName) || message.owner
          }
        }
        return { ...items, assignee: message.owner }
      })
      return {
        groups: divideGroup,
        title: message.taskName || '',
        createdTime: message.createdTime || ''
      }
    })
  return preResult.map((items) => {
    return {
      ...items,
      groups: sortData(items.groups)
    }
  })
}
const sortData = (values) => {
  if (values.length > 1) {
    return values.sort(
      (a, b) => new Date(a.createdTime) - new Date(b.createdTime)
    )
  }
  return values
}
const structData = (value) => {
  const deliverToArr = []
  let transUser
  value.forEach((item, index) => {
    transUser = item.assignee
    if (item.type === 'deliverTo') {
      if (value.length > index + 1) {
        deliverToArr.push({
          ...item,
          deliverToUser: item.assignee || null,
          takeAdvice: []
        })
      } else {
        deliverToArr.push({
          ...item,
          deliverToUser: item.assignee || null
        })
      }
    }
    if (item.type && item.type !== 'deliverTo') {
      if (value.length > index + 1) {
        deliverToArr.push({
          ...item,
          takeAdvice: []
        })
      } else {
        deliverToArr.push(item)
      }
    }
    if (item.type === null) {
      if (deliverToArr.length > 0) {
        const lastItem = deliverToArr.slice(-1)[0]
        if (lastItem.takeAdvice) {
          const newItem = lastItem.takeAdvice.push(item)
          console.log(newItem)
          deliverToArr.splice(deliverToArr.length - 1, 1, lastItem)
        } else {
          deliverToArr.push(item)
        }
      } else {
        deliverToArr.push(item)
      }
    }
  })
  return deliverToArr
}
const renderTakeAdvice = (prefix, value) => {
  return value.reverse().map((item, index) => {
    return (
      <div
        key={index}
        class={`${prefix}-approval-container-box-body-right-head-advice`}
      >
        <Divider
          class={`${prefix}-approval-container-box-body-right-head-advice-line`}
          dashed
        />
        <div
          class={`${prefix}-approval-container-box-body-right-head-advice-title`}
        >
          <span>{item.solicitorSummary}</span>
          <span>{item.createdTime}</span>
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-advice-note`}
        >
          {item.solicitComment}
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-advice-reply`}
        >
          <div
            class={`${prefix}-approval-container-box-body-right-head-advice-reply-title`}
          >
            <span>
              {item.userName} {getComponentLangData().feedbackOpinion}
            </span>
            <span>{item.updatedTime}</span>
          </div>
          <div
            class={`${prefix}-approval-container-box-body-right-head-advice-reply-result ${prefix}-font-${
              item.solicitReply ? '' : 'null'
            }`}
          >
            {item.solicitReply
              ? item.solicitReply
              : item.userName + getComponentLangData().hasYetToReply}
          </div>
        </div>
      </div>
    )
  })
}
const renderContent = (prefix, value, index, flag) => {
  if (value.type === 'deliverTo') {
    return (
      <div
        key={index}
        class={`${prefix}-approval-container-box-body-right-head`}
      >
        <div
          class={`${prefix}-approval-container-box-body-right-head-title`}
        >
          <span>
            {value.userName} {getComponentLangData().turn}{' '}
            {value.assignee} {getComponentLangData().dealWith} 【
            {value.typeDesc}】
          </span>
          <span>{value.createdTime}</span>
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-content`}
        >
          <pre>{value.content}</pre>
        </div>
        {!value.takeAdvice
          ? ''
          : renderTakeAdvice(prefix, value.takeAdvice)}
      </div>
    )
  } else if (value.type) {
    return (
      <div
        key={index}
        class={`${prefix}-approval-container-box-body-right-head`}
      >
        <div
          class={`${prefix}-approval-container-box-body-right-head-title`}
        >
          <span>
            {value.userName}
            <span>【{value.typeDesc}】</span>
          </span>
          <span>{value.createdTime}</span>
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-content`}
        >
          <pre>{value.content}</pre>
        </div>
        {!value.takeAdvice
          ? ''
          : renderTakeAdvice(prefix, value.takeAdvice)}
      </div>
    )
  }
  return (
    <div key={index}>
      <div class={`${prefix}-approval-container-box-body-right-head`}>
        <div
          class={`${prefix}-approval-container-box-body-right-head-title`}
        >
          <span>{value.solicitorSummary}</span>
          <span>{value.createdTime}</span>
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-content`}
        >
          {value.solicitComment}
        </div>
        <div
          style={{ paddingLeft: '30px' }}
          class={`${prefix}-approval-container-box-body-right-head-title`}
        >
          <span>
            {value.userName} {getComponentLangData().feedbackOpinion}
          </span>
          <span>{value.updatedTime}</span>
        </div>
        <div
          style={{ paddingLeft: '30px' }}
          class={`${prefix}-approval-container-box-body-right-head-content ${prefix}-font-${
            value.solicitReply ? '' : 'null'
          }`}
        >
          {value.solicitReply
            ? value.solicitReply
            : value.userName + getComponentLangData().hasYetToReply}
        </div>
      </div>
      <Divider
        class={`${prefix}-approval-container-box-body-right-head-${
          flag ? 'line' : 'adline'
        }`}
        dashed
      />
    </div>
  )
}
const _renderApprovalProcess = () => {
  return (
    <div class={`${_prefix}-approval`}>
      <ul class={`${_prefix}-approval-container`}>
        {state.dataSource.map((items, indexArr) => {
          return (
            <li
              key={indexArr}
              class={`${_prefix}-approval-container-box`}
            >
              <div class={`${_prefix}-approval-container-box-left`}>
                <div
                  class={`${_prefix}-approval-container-box-left-time`}
                >
                  <span>{dayjs(items.createdTime).format('YYYY-MM-DD')}</span>
                  <span>{dayjs(items.createdTime).format('HH:mm')}</span>
                </div>
                <div
                  class={`${_prefix}-approval-container-box-left-header`}
                >
                  <span
                    class={`${_prefix}-approval-container-box-left-header-circle`}
                  />
                  <span
                    class={`${_prefix}-approval-container-box-left-header-icon`}
                  />
                </div>
              </div>
              <div class={`${_prefix}-approval-container-box-body`}>
                <div
                  class={`${_prefix}-approval-container-box-body-title`}
                >
                  {items.title}
                </div>
                <div
                  class={`${_prefix}-approval-container-box-body-right`}
                >
                  {items.groups.map((item, index) =>
                    renderContent(
                      _prefix,
                      item,
                      index,
                      index + 1 < items.groups.length
                    )
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
</script>
<style lang="less">
@import url("./style/index.less");
</style>
