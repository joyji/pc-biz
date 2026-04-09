<!--
 * @Author: ddtong
 * @Date: 2024-08-07 09:36:57
 * @LastEditTime: 2024-08-07 10:57:26
 * @LastEditors: ddtong
 * @Description: ContractFileInfo
-->
<template>
  <component :is="_renderContractFileInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  userId: String,
  refresh: Function
})
insThis.templateId = props.userId

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})


const formReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const contractFileInfoSave = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) { /* empty */ } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const uploadTestDataCallback1 = (status, ret) => {
  // console.log(status);
  if (status === 'done') {
    const dataList = ret.response
    console.log(dataList)
    insThis.formList1.setData(dataList)
    _this.$Message.success('上传成功')
  }
}

const _renderContractFileInfo = () => {
  return (
      <div>
        {/* <div style="text-align: center; margin-right:288px"> */}
        <div style="text-align: center; position:relative; right:17.5%;">
          <span>上传文件：</span>
            <Upload
                    name='选择文件'
                    action={'/showcase/DataListImportControllerDemo/uploadParseDataList/DemoId001'}
                    onChange={uploadTestDataCallback1}
                />
          <span style="color: red;"> * 仅支持PDF格式</span>    
        </div>
          <DetailInfo
              dataFormId="contractissue-AddContractFile"
              formReady={formReady}
              contextPath="mid"
              disabledContainer={true}
          />
      </div>
  )
}
defineExpose({
  contractFileInfoSave
})

</script>
<style lang="less">

</style>
