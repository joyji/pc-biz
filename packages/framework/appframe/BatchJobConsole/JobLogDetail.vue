<!--
 * @Author: xhan4
 * @Date: 2022-05-20 17:43:01
 * @LastEditTime: 2023-12-08 11:17:23
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:JobLogDetail
-->
<template>
  <component :is='_renderJobLogDetail'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object
})
const state = reactive({
  logText: ''
})

onMounted(() => {
  _this.$rest.get(`/batch/logs/${props.param.jobId}`).then((ret) => {
    const logList = []
    for (let i = 0; i < ret.length; i++) {
      const row = ret[i]
      const pad = '    '
      const rowNo = '' + row.lineNumber
      const rowNoText = pad.substring(0, pad.length - rowNo.length) + rowNo
      const logDateTime = new Date(row.logTimestamp)
      const timeStamp = formatDate(logDateTime, 'yyyy-MM-dd hh:mm:ss.S')
      const lineText = `${rowNoText}. [${timeStamp}] [${row.logLevel}] ${row.logMessage}`
      logList.push(lineText)
    }
    state.logText = logList.join('\r\n')
  })
})

const formatDate = (date, fmt) => { // author: meizz
  const o = {
    'M+': date.getMonth() + 1, // 月份
    'd+': date.getDate(), // 日
    'h+': date.getHours(), // 小时
    'm+': date.getMinutes(), // 分
    's+': date.getSeconds(), // 秒
    'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
    S: date.getMilliseconds() // 毫秒
  }
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
  }
  for (const k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)))
    }
  }
  return fmt
}

const _renderJobLogDetail = () => {
  return (<div>
    <div>
      <Divider dashed>{langData.base.appframe.BatchJobConsole.log}</Divider>
      <div class='ro-develop-console-right-border'>
                    <pre class="ro-develop-console-right-bash">
                    {state.logText}
                    </pre>
      </div>
    </div>
  </div>)
}
</script>
<style lang='less'>

</style>
