<!--
 * @Author: xhan4
 * @Date: 2022-05-11 17:30:12
 * @LastEditTime: 2022-05-11 17:49:56
 * @LastEditors: xhan4
 * @Description:HolidayProfile
-->
<template>
  <component :is="_renderHolidayProfile"/>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

import CalendarDetail from './CalendarDetail'


let _this  = getCurrentInstance().proxy
const TabPane = Tabs.TabPane


const attrs = useAttrs()
// 获取包括当年在内的十年的数据
dayjs.locale('zh-cn')
_this.current = dayjs()
const tempYears = []
tempYears.push(dayjs(_this.current).subtract(1, 'y'))
tempYears.push(_this.current)
for (let i = 1; i <= 8; i++) {
  tempYears.push(dayjs(_this.current).add(i, 'y'))
}
const state = reactive({
  years: tempYears,
  allHolidays: []
})

onMounted(() => {
  _this.$openLoading()
  _this.$rest.get('/holiday/holidays').then((data) => {
    state.allHolidays = data.reduce((a, b) => {
      const tempA = {...a}
      const year = dayjs(b.holidayDate).format('YYYY')
      if (!tempA[year]) {
        tempA[year] = []
      }
      tempA[year].push(b.holidayDate)
      return tempA
    }, {})
    _this.$closeLoading()
  })
})

const _renderHolidayProfile = () => {
  return (
      <Row>
        <Tabs
            defaultActiveKey={_this.current.year().toString()}
        >
          {
            state.years.map(y => {
              return (
                  <TabPane
                      tab={
                        <span class={'holiday-profile-tab'}>
                              <span
                                  class={'holiday-profile-tab-name'}
                              >
                                {y.year()}
                              </span>
                              <span
                                  style={{display: (state.allHolidays[y.year()] || []).length > 0 ? '' : 'none'}}
                                  class={'holiday-profile-tab-count'}
                              >
                                {(state.allHolidays[y.year()] || []).length}
                              </span>
                            </span>
                      }
                      key={y.year().toString()}
                  >
                    <CalendarDetail {...attrs} date={y}/>
                  </TabPane>
              )
            })
          }
        </Tabs>
      </Row>

  )
}
</script>
<style lang="less">
@import url('./index.css');
</style>
