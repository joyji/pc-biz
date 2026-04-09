<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DatePicker, Select, Tooltip} from 'ant-design-vue'
import {objectFuncs} from '@amix/tools'


let _this  = getCurrentInstance().proxy

const {RangePicker} = DatePicker
const getValue = objectFuncs.getValue
const {Option} = Select

 const props = defineProps(["param"])

const state = reactive({
  children: [],
  content: [],
  behavior: []
})

onMounted(() => {
  _this.$rest.get(`/audit/behavior/getUserBaseInfoList`).then((data) => {
    const options = []
    data.map((item) => {
      options.push(<Option key={item.name + "*" + item.id}>{item.name + "(" + item.code + ")"}</Option>)
    })
    state.children = options
  })

  _this.$rest.get(`/dict/getDictByCode/BehaviorContentClass`).then((res) => {
    let data = {}
        if(res.code==='00000000'){
            data = res.data
        }
    const options = []
    data.items.map((item) => {
      options.push(<Option key={item.code}>{getValue(langData.code, item.nameI18nCode || '', item.name)}</Option>)
    })
    state.content = options
  })

  _this.$rest.get(`/dict/getDictByCode/BehaviorClass`).then((res) => {
    let data = {}
        if(res.code==='00000000'){
            data = res.data
        }
    const options = []
    data.items.map((item) => {
      options.push(<Option key={item.code}>{getValue(langData.code, item.nameI18nCode || '', item.name)}</Option>)
    })
    state.behavior = options
  })
})

const handleChange = (value) => {
  _this.voList.setFilterValue({"operator": value})
}

const behaviorChange = (value) => {
  _this.voList.setFilterValue({"behaviorClass": value})
  let dictKey = "BehaviorContentClass"
  switch (value) {
    case "Visit":
      dictKey = "BehaviorVisitClass"
      break
    case "Browse":
      dictKey = "BehaviorBrowseClass"
      break
    case "Click":
      dictKey = "BehaviorClickClass"
      break
  }
  const options = []
  _this.$rest.get(`/dict/getDictByCode/` + dictKey).then((res) => {
    let data = {}
        if(res.code==='00000000'){
            data = res.data
        }
    data.items.map((item) => {
      options.push(<Option key={item.code}>{item.name}</Option>)
    })
    state.content = options
    const itemCodeArr = data.items.map((item) => {
      return item.code
    })
    const {behaviorContentClass} = _this.voList.getFilter()
    if (!itemCodeArr.contains(behaviorContentClass)) {
      _this.voList.setFilterValue({'behaviorContentClass': null})
    }
  })
}

const contentChange = (value) => {
  _this.voList.setFilterValue({"behaviorContentClass": value})
}

const exportExcel = (isAll) => {
  let excelName = langData.base.appframe.audit.behaviorAuditData
  if (getPropsHistoryObj().history) {
    excelName = langData.base.appframe.audit.behaviorAuditHistoryData
  }
  _this.voList.exportExcel(isAll, excelName + '.xlsx')
}

const formReady = (voList) => {
  _this.voList = voList
  const buttonArr = [{
    name: langData.base.appframe.system.export,
    type: 'primary',
    icon: 'Icon-Btn-Download-4',
    onClick: () => exportExcel(true)
  },]

  if (!getPropsHistoryObj().history) {
    buttonArr.push({
      name: langData.base.appframe.audit.behaviorAuditHistory,
      onClick: () => openHistoryTap(),
    })
  }
  _this.voList.addButton(buttonArr)

  _this.voList.setFilterItemTemplate("operator", (filter) => {
    const children = state.children
    return (
        <Select
            allowClear
            placeholder={langData.base.src.components.pleaseSelect}
            onChange={handleChange}
            showSearch
            value={_this.voList.getFilter().operator}
        >
          {children}
        </Select>
    )
  })

  _this.voList.setFilterItemTemplate("behaviorClass", (filter) => {
    const behavior = state.behavior
    return (
        <Select
            allowClear
            placeholder={langData.base.src.components.pleaseSelect}
            showSearch
            onChange={behaviorChange}
            value={_this.voList.getFilter().behaviorClass}
        >
          {behavior}
        </Select>
    )
  })

  _this.voList.setFilterItemTemplate("behaviorContentClass", (filter) => {
    return (
        <Select
            allowClear
            placeholder={langData.base.src.components.pleaseSelect}
            showSearch
            defaultValue={"Login"}
            onChange={contentChange}
            value={_this.voList.getFilter().behaviorContentClass}
        >
          {state.content}
        </Select>
    )
  })

  _this.voList.setFilterItemTemplate("operationTime", (filter) => {
    let value = _this.voList.getFilter().operationTime
    if (value) {
      value = [_this.$dayjs(value[0], 'YYYY-MM-DD HH:mm:ss'), _this.$dayjs(value[1], 'YYYY-MM-DD HH:mm:ss')]
    } else {
      value = []
    }
    return (
        <RangePicker
            ranges={{
              [langData.base.appframe.audit.today]: [_this.$dayjs().startOf('day'), _this.$dayjs().endOf('day')],
              [langData.base.appframe.audit.lastWeek]: [_this.$dayjs().subtract(7, 'days'), _this.$dayjs()],
              [langData.base.appframe.audit.thisMonth]: [_this.$dayjs().startOf('month'), _this.$dayjs().endOf('month')],
              [langData.base.appframe.audit.lastMonth]: [_this.$dayjs().endOf('day').subtract(1, 'month').startOf('day'), _this.$dayjs().endOf('day')],
              [langData.base.appframe.audit.thisYear]: [_this.$dayjs().startOf('year'), _this.$dayjs().endOf('year')]
            }}
            showTime={{format: 'HH:mm:ss'}}
            format="YYYY-MM-DD HH:mm:ss"
            placeholder={[langData.base.appframe.audit.startTime, langData.base.appframe.audit.endTime]}
            onChange={operateTimeOnChange}
            value={value}
        />
    )
  })

  // _this.voList.setFilterValue({"behaviorContentClass":"Login"})
}

const operateTimeOnChange = (moment, dateStr) => {
  dateStr = moment.length > 0 ? dateStr : null
  _this.voList.setFilterValue({'operationTime': dateStr})
}

const dataReady = (voList) => {
  _this.voList = voList

  _this.voList.setColumnTemplate('sessionId', (text, record, i) => {
    return (<a onClick={() => openSessionDetial(record)}>{record.sessionId}</a>)
  })

  _this.voList.setColumnTemplate('requestQueryString', (text, record, i) => {
    const str = record.requestQueryString?.length > 20 ? record.requestQueryString.substring(0, 20) + "..." : record.requestQueryString
    return (<Tooltip title={record.requestQueryString}>{str}</Tooltip>)
  })
}

const openSessionDetial = (record) => {
  _this.$flexTabs.open(langData.base.appframe.audit.singleSessionContent, 'Monitor/BehaviorAuditMonitor/BehaviorDetailOfSession', {
    record,
    preId: props.param.__id,
    ...getPropsHistoryObj(),
  })
}

const openHistoryTap = () => {
  _this.$flexTabs.open(langData.base.appframe.audit.behaviorAuditHistory, 'Monitor/BehaviorAuditMonitor',
      {
        history: true,
        preId: props?.param?.__id,
      })
}

const getPropsHistoryObj = () => {
  return {
    history: props?.param?.history || null,
  }
}

const render = () => {
  return (
      <DataTable
          dataFormId="monitor-AuditBehaviorList"
          ref={instance => _this.instance = instance}
          params={{...getPropsHistoryObj()}}
          dataReady={dataReady}
          formReady={formReady}
          filter
          pageSize={20}
      />
  )
}
</script>

<style lang="less">
</style>
