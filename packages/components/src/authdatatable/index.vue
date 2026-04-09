<template>
  <component :is="_renderAuthDataTable" />
</template>
<script setup lang="jsx">
import { Spin } from 'ant-design-vue'
import {
  DataTable,
  rest
} from '../index'

const COMPONENT_NAME = 'RoAuthDatatable'
defineOptions({
  name: COMPONENT_NAME,
})

const _All_Data = ref('N')
const props = defineProps({
  //模板id，用于获取模板及数据
  dataFormId: {
    type:String
  },
  //获取所有数据时的模板id
  allDataFormId: {
    type:String
  },
  //是否获取所有数据
  sameDataForm: {
    type:Boolean
  },
  //请求参数，用于获取模板及数据
  params: {
    type:Object
  }
})
const attrs = useAttrs()
const state = reactive({
  dataFormId: null
})
onMounted(
  () => {
    let dataFormId = props.dataFormId
    rest.get(`/common/dataAuth/${props.dataFormId}`).then((result) => {
      if (result) {
        if (!props.sameDataForm) {
          dataFormId = props.allDataFormId || `${props.dataFormId}All`
        }
        _All_Data.value = 'Y'
      }
    }).finally(() => {
      state.dataFormId = dataFormId
    })
  }
)

const _renderAuthDataTable = () => {
  const params = { ...(props.params || {}) }
  if (_All_Data.value) {
    params._All_Data = _All_Data.value
  }
  if (state.dataFormId) {
    return (
      <DataTable
        {...attrs}
        {...props}
        dataFormId={state.dataFormId}
        params={params}
      />
    )
  } else {
    const flag = true
    return (
      <div style={{ width: '100%', textAlign: 'center' }}>
        <Spin spinning={flag} />
      </div>
    )
  }
}
</script>
<style lang="less"></style>
