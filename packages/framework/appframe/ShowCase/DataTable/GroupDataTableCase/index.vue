<!--
 * @Author: rhuang
 * @Date: 2022-03-21 10:19:50
 * @LastEditTime: 2022-03-30 16:04:30
 * @LastEditors: rhuang
 * @Description: GroupDataTableCase
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Download, GroupDataTable, Upload} from "@amix/components"


let _this  = getCurrentInstance().proxy
// const state = reactive({
//     defaultOpenKeys:[1,2,3,4]
// })
// setTimeout(()=>{
// state.defaultOpenKeys=[1,2]
// },500)
const formReady = (formList) => {
  _this.voList = formList
  _this.voList.setColumnTemplate('upload',(text, record, index) => {
    
      return (
        <Upload
        action={`/common/FileOperateController/uploadFile/${record.id}/cust/${record.fileId}`}
        onChange={(fileStatus,file)=>uploadFile(fileStatus,file,record)}
        />       
      )
    
    
  })
}


const signMethodShow= (uploadfileName,fileInfo)=>{
  //线下 最新文件
  _this.voList.setColumnTemplate('fileName',(text, record, index) => {
    const value=_this.voInfo.getValue("signMethod");
    console.log(_this.voInfo.getValue("id"),record.fileName);
    if(value==='2'&& !record.fileName && !(fileInfo?.id === record?.id)){
      return (
        <Upload
        action={`/common/FileOperateController/uploadFile/${record.id}/cust/${record.fileId}`}
        onChange={(fileStatus,file)=>uploadFile(fileStatus,file,record)}
        />       
      )
    
    }else{
       
      return (
       <div style={{display:'flex'}}>{record.fileName || (fileInfo.id === record.id && uploadfileName)}{record.fileName || (fileInfo.id === record.id && uploadfileName) ? <a onClick={() => deleteFile(record)}>删除</a> : null}</div>      
      )
    }
  })
}

const uploadChange = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Notify.info(langData.base.appframe.showCase.uploadedSuccessful)
    _this.formList.refresh()
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Notify.info(langData.base.appframe.showCase.uploadFailed)
  }
}

const formatGroupName = (voList, dataList, subList) => {
  // 根据代码表值，取代代码表标签，并设置为分组名称
  let groupName = langData.base.appframe.showCase.noGroup
  const gender = subList[0].gender
  const dicts = _this.formList.getColumnDict('gender')

  for (let i = 0; i < dicts.length; i++) {
    const item = dicts[i]
    if (item.code === gender) {
      groupName = item.name
    }
  }

  let groupHeader = <span>{langData.base.appframe.showCase.noGroup}</span>

  if (groupName) {
    groupHeader = <span>{groupName}<i style={{color: '#F00'}}>({subList.length})</i></span>
  }
  return groupHeader
}

const render = () => {
  return (
      <GroupDataTable
          dataFormId="demo-PersonListFile"
          params={{code: 'BeanPersonList'}}
          formReady={formReady}
          groupIdField={'gender'}
          // groupName={"groupName"}
          // defaultOpenKeys={['START_PROJECT_REPORT', '__ungroup']}
          groupName={formatGroupName}
          defaultOpenAllKeys={true}
          closePagination={true}
          pageSize={99}
      />

  )
}

</script>
<style lang="">

</style>
