<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import {onUnmounted, reactive} from "vue";
import dayjs from "dayjs";

let _this = getCurrentInstance().proxy;
let insThis = {};
const attrs = useAttrs()

const props = defineProps([
  "reportId",
  "fileId"
]);

const state = reactive({
  fileList:[],
  fileId:'',
  fileName:''
})

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
    insThis.voInfo.setItemTemplate('fileList', (value, element) => {
      return (
          <div>
            <Upload
                fileList={state.fileList}
                showFileList={true}
                contextPath={'config'}
                customDocumentSuffix={['.pdf', '.docx', '.doc']}
                action={`/file/opr/uploadFile/${props.reportId}/preThreeReportIdCredit/null`}
                onChange={(fileStatus,file)=>uploadFile(fileStatus,file)}
                onRemove={removeFile}
                showUploadList={{showRemoveIcon: true}}
                name={'上传'}
                buttonType={'link'}
                fileListNumber={1}
                multiple={true}></Upload>
          </div>
      )
    })
}

// 设置不可选的日期
const disabledDate1 = (current) => {
  const start = new Date().getTime() - 24 * 60 * 60 * 1000;
  const end = new Date('2099-12-12').getTime();
  const datastamp = current.toDate();
  if (datastamp > start && datastamp <= end) return false
  return true
}

// 限制小于等于当前日期
const disabledDateMin  = (current) => {
  const datastamp = current.toDate(); // 当前日期
  const start = dayjs().endOf('day').valueOf();
  if (datastamp <= start ) return false // 可选
  return true // 不可选
}


const uploadFile = (status, res,fileList) => {
  if (status === 'done') {
    let fileListRes = insThis.voInfo.getValue('fileList')||[]
    debugger
    fileListRes.push(res.response.data)
    state.fileList.push(fileListRes)
    insThis.voInfo.setValue('fileList',fileListRes)
    insThis.voInfo.setValue('fileId',res.response.data)
    insThis.voInfo.setValue('fileName',res.name)
  }
}
const removeFile = (info) => {
  console.log(info);
  var fileList = insThis.voInfo.getValue('fileList').filter(item=>item.fileId !== (info.fileId))
  state.fileList= fileList
  insThis.voInfo.setValue('fileList',fileList)

}


const getDataInfo = () => {
  return insThis.voInfo.getData();
}


const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  state.fileList = insThis.voInfo.getValue('fileList') || []

  //设置选择日期必须大于今天
  insThis.voInfo.setItemTemplate('authorizationExpirationDate',(text, record, index) => {
    return (
        <DatePicker
            disabledDate={disabledDate1}
            value={text}
        />
    )
  })

  //设置选择日期必须大于今天
  insThis.voInfo.setItemTemplate('authorizationStartDate',(text, record, index) => {
    return (
        <DatePicker
            disabledDate={disabledDateMin}
            value={text}
        />
    )
  })
  insThis.voInfo.setItemOnChange('authorizationStartDate',value => {
    if(value){
      let dateEnd=new Date(value)  
      dateEnd.setDate(dateEnd.getDate()+30)
      const year=dateEnd.getFullYear()
      const month = ("0" + (dateEnd.getMonth() + 1)).slice(-2);
      const day = ("0" + dateEnd.getDate()).slice(-2);
      const dateString = year + "-" + month + "-" + day;
     insThis.voInfo.setValue('authorizationExpirationDate', dateString)
    }
    
  })

};



const saveData = () =>{
  return  insThis.voInfo.saveData();
}

const _render = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="riskinfo-threePartyUpload"
            formReady={formReady}
            dataReady={dataReady}
            params={{
              reportId: props.reportId,
            }}
            contextPath={'pre'}
        />
      </div>
  );
};

defineExpose({
  saveData
})

</script>
<style lang="less"></style>