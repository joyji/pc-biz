<template>
  <component :is="_renderCalendarDetail"/>
</template>

<script lang="jsx" setup>
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import {Calendar, ConfigProvider, Fieldset} from "@amix/components"
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import LegalDetail from './LegalDetail'

import { computed } from 'vue'

let _this  = getCurrentInstance().proxy

dayjs.locale('zh-cn')
const props = defineProps({
  date: String
})
const state = reactive({
  value: props.date,
  currentYearHolidays: []
})

const weekend = computed(() => {
  return state.currentYearHolidays
    .filter(h => h.holidayType === 'weekend')
    .reduce((a, b) => {
      const tempA = a
      const mouth = dayjs(b.holidayDate).format('M')
      if (!tempA[mouth]) {
        tempA[mouth] = []
      }
      tempA[mouth].push(b)
      return tempA
    }, {})
})
const legal = computed(() => {
  return state.currentYearHolidays
    .filter(h => h.holidayType === 'legal')
    .reduce((a, b) => {
      const tempA = a
      const name = b.holidayName
      if (!tempA[name]) {
        tempA[name] = []
      }
      tempA[name].push(b)
      return tempA
    }, {})
})
onMounted(() => {
  getholidays()
})
const getholidays = () => {
  const date = state.value.format('x')
  _this.$rest.get(`/holiday/holidays/${date}`).then((data) => {
    state.currentYearHolidays = data
    _this.$closeLoading()
  })
}
const _initWeekend = () => {
  const date = state.value.format('x')
  _this.$openLoading()
  _this.$rest.post(`/holiday/init/${date}`).then(() => {
    getholidays()
  })
}
const _workDay = () => {
  const date = state.value.format('x')
  _this.$openLoading()
  _this.$rest.post(`/holiday/workDay/${date}`).then(() => {
    getholidays()
  })
}
const onSelect = (value) => {
  state.value = value
}

const onPanelChange = (value) => {
  state.value = value
}

const getDayDate = (value) => {
  const stringValue = value.current.format('MM-DD-YYYY')
  return state.currentYearHolidays.filter(d => dayjs(d.holidayDate).format('MM-DD-YYYY') === stringValue)[0]
}

const dateFullCellRender = (value) => {
  const data = getDayDate(value)
  let cellContent = <span>&nbsp;</span>
  let className = 'workday'
  if (data) {
    const type = data.holidayType === 'weekend' ? langData.base.appframe.configuration.weekend : langData.base.appframe.configuration.holiday
    cellContent = <span class={'cell-content'}>{type}</span>
    className = data.holidayType
  }
  return (
      <div class={`ant-fullcalendar-date ${className}`}>
        <div class="ant-fullcalendar-value">{value.current.date()}</div>
        <div class="ant-fullcalendar-content">
          {cellContent}
        </div>
      </div>
  )
}

const getSimpleDataRange = (days) => {
  return days.sort((a, b) => new Date(a.holidayDate).getTime() - new Date(b.holidayDate).getTime())
      .map(d => {
        return {
          date: dayjs(d.holidayDate).format('MM-DD'),
          note: d.note
        }
      })
}

const generate = (date, values) => {
  const tempValues = {...values}
  delete tempValues.rangeDate
  return {
    holidayDate: date.format('YYYY-MM-DD HH:mm:ss'),
    ...tempValues
  }
}

const addLegal = () => {
  _this.$openModal(<LegalDetail date={props.date}/>, {
    title: langData.base.appframe.configuration.addStatutoryHoliday,
    defaultButton: true,
    onOk: (modal, com, btn) => {
      com.save((values) => {
        modal && modal.close()
        // 构造数组
        const tempDays = []
        const day1 = values.rangeDate[0]
        const day2 = values.rangeDate[1]
        const count = dayjs(day2).diff(dayjs(day1), 'days')
        tempDays.push(day1)
        for (let i = 1; i <= count; i++) {
          tempDays.push(dayjs(day1).add(i, 'days'))
        }
        btn.setLoading(true)
        _this.$rest.post('/holiday/legal', tempDays.map(d => generate(d, values))).then(() => {
          _this.$openLoading()
          btn.setLoading(false)
          getholidays()
        })
      })
    }
  })
}

const renderWeekendContent = (data) => {
  const weekend = data
    .filter(h => h.holidayType === 'weekend')
    .reduce((a, b) => {
      const tempA = a
      const mouth = dayjs(b.holidayDate).format('M')
      if (!tempA[mouth]) {
        tempA[mouth] = []
      }
      tempA[mouth].push(b)
      return tempA
    }, {})
  return Object.keys(weekend).map(m => (
    <tr key={m}>
      <td>{m}</td>
      <td>{weekend[m].map(w => dayjs(w.holidayDate).format('D')).join(',')}</td>
    </tr>
  ))
}
const renderLegalContent = (data) => {
  const legal = data
    .filter(h => h.holidayType === 'legal')
    .reduce((a, b) => {
      const tempA = a
      const name = b.holidayName
      if (!tempA[name]) {
        tempA[name] = []
      }
      tempA[name].push(b)
      return tempA
    }, {})
  return Object.keys(legal).map(m => {
    const simple = getSimpleDataRange(legal[m])
    const date = [...new Set(simple.map(s => s.date))].join(',')
    const note = [...new Set(simple.map(s => s.note))].join(',')
    return (
      <tr key={m}>
        <td>{m}</td>
        <td>{date}</td>
        <td>{legal[m].length}</td>
        <td>{note}</td>
      </tr>
    )
  })
}

const _renderCalendarDetail = () => {

  return (
    <Row gutter={10}>
        <Row gutter={10}>
          <Col span={10}>
            <Fieldset legend={langData.base.appframe.configuration.holidayCalendar}  showArrow={false}>
              <div class='holidayProfile-calendar'>
                <Button type={'primary'}
                        onClick={_initWeekend}>{langData.base.appframe.configuration.initDoubleWeekend}</Button><Divider
                  type="vertical"/>
                <Button onClick={_workDay}>{langData.base.appframe.configuration.changeWorkday}</Button><Divider
                  type="vertical"/>
                <Button type={'primary'}
                        onClick={addLegal}>{langData.base.appframe.configuration.addStatutoryHoliday}</Button><Divider
                  type="vertical"/>
                <div
                    style={{
                      border: '1px solid #d9d9d9',
                      borderRadius: 4,
                      marginTop: 5
                    }}>
                  <ConfigProvider locale={zhCN}>
                    <Calendar
                        fullscreen={false}
                        value={state.value}
                        onSelect={onSelect}
                        onPanelChange={onPanelChange}
                        dateFullCellRender={dateFullCellRender}
                        yearChange={false}
                    />
                  </ConfigProvider>
                </div>
              </div>
            </Fieldset>

          </Col>
          <Col span={5}>
            <Fieldset legend={langData.base.appframe.configuration.doubleWeekend}  showArrow={false}>
              <div style={{ overflow: 'auto'}}>
                <table class={'holiday-table'}>
                  <thead>
                  <tr>
                    <th>{langData.base.appframe.configuration.month}</th>
                    <th>{langData.base.appframe.configuration.date}</th>
                  </tr>
                  </thead>
                  <tbody>
                  {
                    Object.keys(weekend.value).map(m => (
                        <tr key={m}>
                          <td>{m}</td>
                          <td>{weekend.value[m].map(w => dayjs(w.holidayDate).format('D')).join(',')}</td>
                        </tr>
                    ))
                  }
                  </tbody>
                </table>
              </div>
            </Fieldset>
          </Col>
          <Col span={9}>
            <Fieldset legend={langData.base.appframe.configuration.statutoryHoliday}  showArrow={false}>
              <div>
                <table class={'holiday-table'}>
                  <thead>
                  <tr>
                    <th>{langData.base.appframe.configuration.festival}</th>
                    <th>{langData.base.appframe.configuration.holidayPeriod}</th>
                    <th>{langData.base.appframe.configuration.days}</th>
                    <th>{langData.base.appframe.configuration.vacationExplain}</th>
                  </tr>
                  </thead>
                  <tbody>
                  {
                    Object.keys(legal.value).map(m => {
                      const simple = getSimpleDataRange(legal.value[m])
                      const date = [...new Set(simple.map(s => s.date))].join(',')
                      const note = [...new Set(simple.map(s => s.note))].join(',')
                      return (
                          <tr key={m}>
                            <td>{m}</td>
                            <td>{date}</td>
                            <td>{legal.value[m].length}</td>
                            <td>{note}</td>
                          </tr>
                      )
                    })
                  }
                  </tbody>
                </table>
              </div>
            </Fieldset>
          </Col>
        </Row>
      </Row>
  )
}

</script>
<style lang="less">
@import './index.css';
</style>
