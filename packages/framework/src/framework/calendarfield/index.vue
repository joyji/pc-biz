<template>
  <component :is="_renderCalendarField"></component>
</template>

<script lang="jsx" setup>

import {Badge, Button, Calendar, ConfigProvider} from "@amix/components"
import TodoComponents from './TodoComponents'
import zhCN from 'ant-design-vue/es/locale/zh_CN'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  listMonthData: Array,
  listDayData: Array,
  currentMonth: Number,
  todoComponentsData: Array,
  data: Array,
  url: String,
  onPanelChange: Function,
  onSelect: Function,
  addTodo: Function
})
onMounted(() => {
  _adjustHeight()
})

const _getMonthListData = (value) => {
  let listData = []
  if (!Array.isArray(props.listMonthData)) return listData;
  switch (value.month()) {
    case 0:
      listData = _getList(props.listMonthData[0]);
      break
    case 1:
      listData = _getList(props.listMonthData[1]);
      break
    case 2:
      listData = _getList(props.listMonthData[2]);
      break
    case 3:
      listData = _getList(props.listMonthData[3]);
      break
    case 4:
      listData = _getList(props.listMonthData[4]);
      break
    case 5:
      listData = _getList(props.listMonthData[5]);
      break
    case 6:
      listData = _getList(props.listMonthData[6]);
      break
    case 7:
      listData = _getList(props.listMonthData[7]);
      break
    case 8:
      listData = _getList(props.listMonthData[8]);
      break
    case 9:
      listData = _getList(props.listMonthData[9]);
      break
    case 10:
      listData = _getList(props.listMonthData[10]);
      break
    case 11:
      listData = _getList(props.listMonthData[11]);
      break
  }
  return listData
}

const _getDayListData = (value) => {
  let listData = []
  if (!Array.isArray(props.listDayData)) return listData;
  switch (value.date()) {
    case 1:
      listData = _getList(props.listDayData[0]);
      break
    case 2:
      listData = _getList(props.listDayData[1]);
      break
    case 3:
      listData = _getList(props.listDayData[2]);
      break
    case 4:
      listData = _getList(props.listDayData[3]);
      break
    case 5:
      listData = _getList(props.listDayData[4]);
      break
    case 6:
      listData = _getList(props.listDayData[5]);
      break
    case 7:
      listData = _getList(props.listDayData[6]);
      break
    case 8:
      listData = _getList(props.listDayData[7]);
      break
    case 9:
      listData = _getList(props.listDayData[8]);
      break
    case 10:
      listData = _getList(props.listDayData[9]);
      break
    case 11:
      listData = _getList(props.listDayData[10]);
      break
    case 12:
      listData = _getList(props.listDayData[11]);
      break
    case 13:
      listData = _getList(props.listDayData[12]);
      break
    case 14:
      listData = _getList(props.listDayData[13]);
      break
    case 15:
      listData = _getList(props.listDayData[14]);
      break
    case 16:
      listData = _getList(props.listDayData[15]);
      break
    case 17:
      listData = _getList(props.listDayData[16]);
      break
    case 18:
      listData = _getList(props.listDayData[17]);
      break
    case 19:
      listData = _getList(props.listDayData[18]);
      break
    case 20:
      listData = _getList(props.listDayData[19]);
      break
    case 21:
      listData = _getList(props.listDayData[20]);
      break
    case 22:
      listData = _getList(props.listDayData[21]);
      break
    case 23:
      listData = _getList(props.listDayData[22]);
      break
    case 24:
      listData = _getList(props.listDayData[23]);
      break
    case 25:
      listData = _getList(props.listDayData[24]);
      break
    case 26:
      listData = _getList(props.listDayData[25]);
      break
    case 27:
      listData = _getList(props.listDayData[26]);
      break
    case 28:
      listData = _getList(props.listDayData[27]);
      break
    case 29:
      listData = _getList(props.listDayData[28]);
      break
    case 30:
      listData = _getList(props.listDayData[29]);
      break
    case 31:
      listData = _getList(props.listDayData[30]);
      break
    default:
  }
  return listData
}

const _getList = (listDayData) => {
  const listData = []
  if (listDayData) {
    for (const typeDate in listDayData) {
      listData.push({type: typeDate})
    }
  }
  return listData
}
const _dateCellRender = ({current}) => {
  const listData = _getDayListData(current)
  const changeMonth = current.month() + 1
  // 传过来的月份
  if (changeMonth === props.currentMonth) {
    return listData
        ? (
            <div style={{position: 'relative'}}>
              <ul class="events" style={{position: 'absolute', width: 68, left: '50%', marginLeft: -34}}>
                {listData.map((item, index) => (
                    <li style={{display: 'inline-block'}} key={index}>
                      <Badge status={item ? item.type : ''}/>
                    </li>
                ))}
              </ul>
            </div>
        )
        : null
  }
}

const _monthCellRender = ({current}) => {
  const listData = _getMonthListData(current)
  return (
      <div style={{position: 'relative'}}>
        <ul class="events" style={{position: 'absolute', width: 68, left: '50%', marginLeft: -34}}>
          {listData.map((item, index) => (
              <li style={{display: 'inline-block'}} key={index}>
                <Badge status={item.type}/>
              </li>
          ))}
        </ul>
      </div>
  )
}

const _adjustHeight = () => {
  const elementResizeDetectorMaker = require('element-resize-detector')
  const erd = elementResizeDetectorMaker()
  const calendar = document.querySelector('.calendar')
  if (props.todoComponentsData) {
    const todo = document.querySelector('.todo')
    if (calendar && todo) {
      erd.listenTo(calendar, () => {
        todo.style.height = calendar.offsetHeight - 398 + 'px'
      })
    }
  }
}
const _componentsbuild = () => {
  const size = props.todoComponentsData.length
  if (size === 0) {
    return null
  } else {
    return (
        <div>
          {
            props.todoComponentsData.map((data, index) =>
                <TodoComponents key={index} data={data} date={props.date} flexTabs={_this.$flexTabs} url={props.url}/>
            )}
        </div>
    )
  }
}
const _renderCalendarField = () => {
  return (
      <div class={'calendar'} style={{minWidth: 0, minHeight: 0}}>
        <div style={{
          padding: '15px 0 0 30px',
          fontFamily: 'sans-serif',
          fontWeight: 700,
          fontSize: '18px',
          color: 'rgba(0, 0, 0, 0.85)'
        }}>
          {langData.base.app.common.calendar}
        </div>
        <div>
          <ConfigProvider locale={zhCN}>
            <Calendar
                style={{width: '100%', height: '100%'}}
                onPanelChange={props.onPanelChange}
                onSelect={props.onSelect}
                fullscreen={false}
                dateCellRender={_dateCellRender}
                monthCellRender={_monthCellRender}
            />
          </ConfigProvider>
        </div>
        {props.addTodo
            ? (
                <div style={{overflow: 'hidden'}}>
                  <Button
                      onClick={props.addTodo}
                      size={'large'}
                      style={{
                        width: '24px',
                        padding: '0px',
                        marginRight: '15px',
                        background: 'rgba(255,255,255,1)',
                        borderRadius: '3px',
                        border: '1px solid rgba(201,201,201,1)',
                        float: 'right',
                        color: 'rgba(0,0,0,0.45)',
                        height: 'auto'
                      }}
                      icon={'Icon-Btn-Add-2'}></Button>
                </div>
            )
            : null
        }
        <div class={'todo'} style={{width: '100%', overflowY: 'auto', overflowX: 'hidden', marginTop: '6px'}}>
          {Array.isArray(props.todoComponentsData)
              ? (
                  _componentsbuild()
              )
              : null}
        </div>
      </div>
  )
}
</script>

<style lang="less">
@import url('./less/index.less');
</style>
