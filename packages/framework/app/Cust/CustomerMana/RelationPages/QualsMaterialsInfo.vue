<template>
  <component :is='_renderQualsMaterialsInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import { reactive } from "vue"; 
import {cache} from '@amix/tools';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object

})
const state = reactive({
  fileList:[]
})

_this.roId = props.id

const dataReady = (voInfo) => {
    state.fileList = _this.voInfo.getValue('fileList') || []

}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('fileType',props.param&&props.param.dicType)
  _this.voInfo.setValue('fileCode',props.param&&props.param.fileCode)
  _this.voInfo.setValue('isMust',props.param&&props.param.isMust)
  _this.voInfo.setValue('sortCode',props.param&&props.param.sortCode)
  // if(props.param&&props.param.fileCode&&'InstitutionalPracticeLicense'===props.param.fileCode){
  //    _this.voInfo.setItemRequired('documentCode',true)
  //   _this.voInfo.setItemRequired('documentApproveDate',true)
  //    _this.voInfo.setItemRequired('documentExpireDate',true)
  // }else{
  //     _this.voInfo.setItemRequired('documentCode',false)
  //     _this.voInfo.setItemRequired('documentApproveDate',false)
  //    _this.voInfo.setItemRequired('documentExpireDate',false)
  // }
  _this.voInfo.setValue('custId',props.param.custId)
    _this.voInfo.setItemTemplate('fileList', (value, element) => {
        return (
            <div>
                <Upload
                    fileList={state.fileList}
                    showFileList={true}
                    contextPath={'config'}
                    customDocumentSuffix={['.pdf','.png','.jpg','.rar','.zip','.7z']}
                    action={"/file/opr/uploadFile/simple"}
                    onChange={uploadFile}
                    onRemove={removeFile}
                    showUploadList={{ showRemoveIcon: true }}
                    name={'上传'}
                    buttonType={'link'}
                    multiple={true}></Upload>
            </div>
        )
    })
}

const uploadFile = (status, res,fileList) => {
    if (status === 'done') {
            let fileListRes = _this.voInfo.getValue('fileList')||[]
            fileListRes.push(res.response.data)
        _this.voInfo.setValue('fileList',fileListRes)
        _this.voInfo.setValue('materialId',fileListRes.map(i=>i.fileId).join(','))
    }
}
const removeFile = (info) => {
    console.log(info);
        var fileList = _this.voInfo.getValue('fileList').filter(item=>item.fileId !== (info.fileId))
            state.fileList= fileList
            _this.voInfo.setValue('fileList',fileList)

}
const saveQualsMaterialsInfo = (cb) => {
  _this.voInfo.setValue('custId',props.param.custId)
    _this.voInfo.setValue('updateBy', _this.$cache.getUser().id)
    _this.voInfo.setValue('updateTime',dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'))
// new Date(dayjs(new Date()).format("YYYY-MM-DD"))
  if (props.param.customerType === 'ind') {
    _this.voInfo.setValue('fileSource', '4')
  }
  nextTick(()=>{
    _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    }
    cb(err, values)
  })
  });
}

const _renderQualsMaterialsInfo = () => {
  return (
    <div>
      <DetailInfo
          dataFormId="cust-QualsMaterialsInfo"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'cust'}
          disabledContainer={true}
          params={{id: props.param.id,custId:props.param.custId}}

      />
    </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveQualsMaterialsInfo
})
</script>
<style lang='less'>

</style>
