<!--
 * @Author: xhan4
 * @Date: 2022-05-11 17:12:13
 * @LastEditTime: 2022-05-11 18:01:09
 * @LastEditors: xhan4
 * @Description: LegalDetail
-->
<template>
  <component :is="_renderLegalDetail"/>
</template>

<script lang="jsx" setup>

import {DatePicker} from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import {ConfigProvider, Form, Select, Text} from "@amix/components"

const RangePicker = DatePicker.RangePicker

const props = defineProps({
  date: String,
  form: Object
})
const state = reactive({
  formState: {
    rangeDate: [props.date, props.date]
  }
})
const formRef = ref(null);

const save = (callback) => {
  formRef.value.validate().then((values) => {
    callback && callback(values)
  })
}
const changeFormValue = (value, name) => {
  state.formState[name] = value;
}
const _renderLegalDetail = () => {
  const formItemLayout = {
    labelCol: {
      xs: {span: 24},
      sm: {span: 8}
    },
    wrapperCol: {
      xs: {span: 24},
      sm: {span: 16}
    }
  }
  return (
      <ConfigProvider locale={zhCN}>
        <Form ref={formRef} model={state.formState}>
          <FormItem
              {...formItemLayout}
              style={{marginBottom: '0px'}}
              label={langData.base.appframe.configuration.holidayName}
              name='holidayName'
              rules={[{required: true, message: langData.base.appframe.configuration.holidayNameCannotBeEmpty}]}
          >
            <Text value={state.formState.holidayName} onChange={(value) => changeFormValue(value,'holidayName')}/>
          </FormItem>
          <FormItem
              {...formItemLayout}
              style={{marginBottom: '0px'}}
              label={langData.base.appframe.configuration.holidayType}
              name='holidayType'
              rules={[{required: true, message: langData.base.appframe.configuration.holidayTypesCannotBeEmpty}]}
          >
            <Select value={state.formState.holidayType} options={[{code: 'weekend', name: langData.base.appframe.configuration.doubleWeekend},
              {code: 'legal', name: langData.base.appframe.configuration.statutoryHoliday}]}
              onChange={(value) => changeFormValue(value,'holidayType')}
            />
          </FormItem>
          <FormItem
              {...formItemLayout}
              style={{marginBottom: '0px'}}
              label={langData.base.appframe.configuration.holidayRange}
              name='rangeDate'
              rules={[{required: true, message: langData.base.appframe.configuration.holidaysRangeCannotBeEmpty}]}
          >
            <RangePicker value={state.formState.rangeDate} onChange={(value) => changeFormValue(value,'rangeDate')}/>
          </FormItem>
          <FormItem
              {...formItemLayout}
              style={{marginBottom: '0px'}}
              label={langData.base.appframe.configuration.holidayExplain}
              name='note'
          >
            <Text value={state.formState.note} onChange={(value) => changeFormValue(value,'note')}/>
          </FormItem>
        </Form>
      </ConfigProvider>

  )
}

defineExpose({save})
</script>
<style lang="less">

</style>
